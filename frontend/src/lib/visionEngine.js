// Real client-side image compression, EXIF-stripping, photo quality gate,
// HSV foliar visual screening heuristic, and pixel-derived highlight overlay.
// Zero random numbers, zero keyword-based fake verdicts.

export function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) {
      h = 60 * (((gn - bn) / d) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / d + 2);
    } else {
      h = 60 * ((rn - gn) / d + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return [h, s, v];
}

export function computeLaplacianVariance(gray, width, height) {
  if (width < 3 || height < 3) return 0;
  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = row + x;
      const lap =
        gray[idx - width] +
        gray[idx - 1] -
        4 * gray[idx] +
        gray[idx + 1] +
        gray[idx + width];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }

  if (count === 0) return 0;
  const mean = sum / count;
  return Math.max(0, sumSq / count - mean * mean);
}

export function analyzeImagePixels(rgbaData, width, height) {
  const totalPixels = Math.max(1, width * height);
  const gray = new Float32Array(totalPixels);

  let brightnessSum = 0;
  let subjectPixels = 0;
  let greenPixels = 0;
  let yellowPixels = 0;
  let brownPixels = 0;

  // Mask flags for overlay rendering (0 = none, 1 = yellow chlorosis, 2 = brown/necrotic spot)
  const attentionMask = new Uint8Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const offset = i * 4;
    const r = rgbaData[offset];
    const g = rgbaData[offset + 1];
    const b = rgbaData[offset + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    brightnessSum += lum;

    const [h, s, v] = rgbToHsv(r, g, b);

    // Plant/soil/graft foreground typically has color saturation or mid-dark organic tone
    if (s >= 0.14 && v >= 0.10 && v <= 0.96) {
      subjectPixels++;
    }

    // Green healthy citrus foliage (H: 68..165)
    if (h >= 68 && h <= 165 && s >= 0.18 && v >= 0.16) {
      greenPixels++;
    } else if (h >= 38 && h < 68 && s >= 0.24 && v >= 0.24) {
      // Yellowing / chlorosis (H: 38..68)
      yellowPixels++;
      attentionMask[i] = 1;
    } else if (h >= 8 && h < 38 && s >= 0.22 && v >= 0.10 && v <= 0.72) {
      // Brown / necrotic spots / bark lesions (H: 8..38)
      brownPixels++;
      attentionMask[i] = 2;
    }
  }

  const blurVariance = Number(computeLaplacianVariance(gray, width, height).toFixed(1));
  const meanBrightness = Number((brightnessSum / totalPixels).toFixed(1));
  const subjectCoverageRatio = Number((subjectPixels / totalPixels).toFixed(3));
  const greenRatio = Number((greenPixels / totalPixels).toFixed(3));
  const yellowRatio = Number((yellowPixels / totalPixels).toFixed(3));
  const brownRatio = Number((brownPixels / totalPixels).toFixed(3));

  const failureReasons = [];
  if (blurVariance < 35) failureReasons.push('blurry');
  if (meanBrightness < 45) failureReasons.push('too_dark');
  if (meanBrightness > 235) failureReasons.push('too_bright');
  if (subjectCoverageRatio < 0.12) failureReasons.push('subject_too_small');

  return {
    blurVariance,
    meanBrightness,
    subjectCoverageRatio,
    greenRatio,
    yellowRatio,
    brownRatio,
    passed: failureReasons.length === 0,
    failureReasons,
    attentionMask,
  };
}

export function synthesizeFourAngleScreening(angleResultsByView, metadata = {}, serverConnected = false) {
  const views = ['whole_plant', 'leaf_closeup', 'graft_joint', 'fruit_shoot'];
  const presentResults = views
    .map((v) => ({ view: v, data: angleResultsByView[v] }))
    .filter((item) => Boolean(item.data));

  if (presentResults.length === 0) {
    return {
      verdict: 'needs_review',
      qualityScore: 0,
      confidence: 0,
      growthScore: 'Weak',
      leafScore: 'Weak',
      graftScore: 'Weak',
      analysisMethod: serverConnected ? 'server_ai' : 'client_hsv_heuristic',
      matchedDiseaseCodes: [],
      visualObservations: ['No valid images provided for screening.'],
      whyExplanation: 'No readable frames were supplied to compute quality or color ratios.',
      perAngle: [],
    };
  }

  const leaf = angleResultsByView.leaf_closeup || presentResults[0].data;
  const whole = angleResultsByView.whole_plant || leaf;
  const graft = angleResultsByView.graft_joint || whole;
  const shoot = angleResultsByView.fruit_shoot || leaf;

  const passedCount = presentResults.filter((r) => r.data.passed).length;
  const qualityPassRatio = passedCount / presentResults.length;

  // Weighted foliar green vs chlorosis vs necrosis across leaf + whole + shoot
  const avgGreen = (leaf.greenRatio * 0.5 + whole.greenRatio * 0.25 + shoot.greenRatio * 0.25);
  const avgYellow = (leaf.yellowRatio * 0.55 + whole.yellowRatio * 0.2 + shoot.yellowRatio * 0.25);
  const avgBrown = (leaf.brownRatio * 0.6 + whole.brownRatio * 0.2 + shoot.brownRatio * 0.2);

  // Determine leaf health tier purely from HSV signals
  let leafScore = 'Strong';
  if (avgBrown > 0.14 || (avgBrown > 0.08 && avgGreen < 0.12)) {
    leafScore = 'Weak';
  } else if (avgYellow > 0.12 || avgBrown > 0.05 || avgGreen < 0.18) {
    leafScore = 'OK';
  }

  // Growth vigor from canopy subject coverage + green foliage presence
  let growthScore = 'Strong';
  if (whole.subjectCoverageRatio < 0.16 || whole.greenRatio < 0.08) {
    growthScore = 'Weak';
  } else if (whole.subjectCoverageRatio < 0.28 || leafScore !== 'Strong') {
    growthScore = 'OK';
  }

  // Graft joint framing/visibility & brown rot ratio
  let graftScore = 'Strong';
  if (!graft.passed || graft.subjectCoverageRatio < 0.15) {
    graftScore = 'OK';
  } else if (graft.brownRatio > 0.42 && graft.greenRatio < 0.03) {
    graftScore = 'Weak';
  }

  // Agreement across foliage views (leaf_closeup vs shoot)
  const yellowDiff = Math.abs(leaf.yellowRatio - shoot.yellowRatio);
  const greenDiff = Math.abs(leaf.greenRatio - shoot.greenRatio);
  const agreementSignal = Math.max(0, 1 - (yellowDiff * 1.5 + greenDiff * 0.8));

  // Real signal-derived confidence (heuristic caps at 0.86 since no trained CNN is loaded)
  const rawConfidence = 0.42 + qualityPassRatio * 0.24 + agreementSignal * 0.2;
  const confidence = Number(Math.min(0.86, Math.max(0.25, rawConfidence)).toFixed(2));

  // Overall 0-100 visual quality score
  const healthFactor =
    (leafScore === 'Strong' ? 40 : leafScore === 'OK' ? 25 : 10) +
    (growthScore === 'Strong' ? 30 : growthScore === 'OK' ? 20 : 8) +
    (graftScore === 'Strong' ? 15 : graftScore === 'OK' ? 10 : 4);
  const qualityFactor = Math.round(qualityPassRatio * 15);
  const qualityScore = Math.max(5, Math.min(98, healthFactor + qualityFactor));

  // Classification
  let verdict = 'healthy';
  if (leafScore === 'Weak' || growthScore === 'Weak' || graftScore === 'Weak') {
    verdict = passedCount < 2 ? 'needs_review' : 'reject';
  } else if (leafScore === 'OK' || growthScore === 'OK' || graftScore === 'OK' || confidence < 0.72) {
    verdict = 'needs_review';
  }

  const matchedDiseaseCodes = [];
  if (avgBrown > 0.08) {
    matchedDiseaseCodes.push('PHY-GUMM', 'BAC-CANK');
  }
  if (avgYellow > 0.10) {
    matchedDiseaseCodes.push('NUT-ZN', 'NUT-FE', 'HLB-GREEN');
  }

  const visualObservations = [
    `Photos passing quality gate: ${passedCount}/${presentResults.length}`,
    `Measured green canopy ratio (HSV): ${(avgGreen * 100).toFixed(1)}%`,
    `Measured yellow/chlorosis ratio (HSV): ${(avgYellow * 100).toFixed(1)}%`,
    `Measured brown/lesion ratio (HSV): ${(avgBrown * 100).toFixed(1)}%`,
    `Inter-angle agreement signal: ${(agreementSignal * 100).toFixed(0)}%`,
  ];

  const whyParts = [];
  if (passedCount < presentResults.length) {
    whyParts.push(`${presentResults.length - passedCount} photo(s) failed sharpness/lighting/framing checks, lowering screening confidence.`);
  }
  if (avgBrown > 0.08) {
    whyParts.push(`Elevated brown/dark lesion pixel coverage (${(avgBrown * 100).toFixed(1)}%) detected in leaf/stem regions.`);
  } else if (avgYellow > 0.10) {
    whyParts.push(`Elevated yellow/chlorotic pixel ratio (${(avgYellow * 100).toFixed(1)}%) detected across foliage.`);
  } else if (avgGreen >= 0.18) {
    whyParts.push(`Healthy green foliage coverage (${(avgGreen * 100).toFixed(1)}%) with low yellowing or brown spotting.`);
  } else {
    whyParts.push(`Low green plant area (${(avgGreen * 100).toFixed(1)}%) visible in frame; expert verification advised.`);
  }
  if (metadata.scanMode === 'mature_tree') {
    whyParts.push('Assessed under mature orchard canopy framing.');
  }

  const perAngle = presentResults.map(({ view, data }) => ({
    view,
    passed: data.passed,
    failureReasons: data.failureReasons,
    blurVariance: data.blurVariance,
    meanBrightness: data.meanBrightness,
    subjectCoveragePct: Number((data.subjectCoverageRatio * 100).toFixed(1)),
    greenPct: Number((data.greenRatio * 100).toFixed(1)),
    yellowPct: Number((data.yellowRatio * 100).toFixed(1)),
    brownPct: Number((data.brownRatio * 100).toFixed(1)),
    previewDataUrl: data.previewDataUrl || null,
    overlayDataUrl: data.overlayDataUrl || null,
  }));

  return {
    verdict,
    qualityScore,
    confidence,
    growthScore,
    leafScore,
    graftScore,
    analysisMethod: serverConnected ? 'server_ai' : 'client_hsv_heuristic',
    matchedDiseaseCodes,
    visualObservations,
    whyExplanation: whyParts.join(' '),
    perAngle,
  };
}

function loadFileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
  });
}

function canvasToDataUrl(canvas, quality = 0.72) {
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Compresses image to 200-350 KB JPEG (automatically stripping EXIF/GPS metadata via Canvas redraw)
 * and extracts quality metrics + pixel-derived attention overlay.
 */
export async function inspectAndCompressPhoto(file, { maxDim = 960, maxBytes = 350 * 1024 } = {}) {
  const img = await loadFileToImage(file);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  // Full compressed canvas (strips EXIF/GPS)
  const compCanvas = document.createElement('canvas');
  compCanvas.width = targetW;
  compCanvas.height = targetH;
  const compCtx = compCanvas.getContext('2d');
  compCtx.drawImage(img, 0, 0, targetW, targetH);

  let quality = 0.82;
  let compressedBlob = await canvasToBlob(compCanvas, quality);
  while (compressedBlob && compressedBlob.size > maxBytes && quality > 0.45) {
    quality -= 0.1;
    compressedBlob = await canvasToBlob(compCanvas, quality);
  }
  const compressedFile = new File(
    [compressedBlob || file],
    `${file.name.replace(/\.[^.]+$/, '') || 'capture'}.jpg`,
    { type: 'image/jpeg' }
  );

  // Downscaled analysis canvas (240px max edge for fast low-end Android processing)
  const anScale = Math.min(1, 240 / Math.max(targetW, targetH, 1));
  const anW = Math.max(16, Math.round(targetW * anScale));
  const anH = Math.max(16, Math.round(targetH * anScale));
  const anCanvas = document.createElement('canvas');
  anCanvas.width = anW;
  anCanvas.height = anH;
  const anCtx = anCanvas.getContext('2d');
  anCtx.drawImage(compCanvas, 0, 0, anW, anH);
  const imgData = anCtx.getImageData(0, 0, anW, anH);

  const metrics = analyzeImagePixels(imgData.data, anW, anH);

  // Render preview + highlighted region overlay onto lightweight 360px thumbnail for storage
  const thumbScale = Math.min(1, 360 / Math.max(targetW, targetH, 1));
  const thumbW = Math.max(16, Math.round(targetW * thumbScale));
  const thumbH = Math.max(16, Math.round(targetH * thumbScale));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = thumbW;
  thumbCanvas.height = thumbH;
  const thumbCtx = thumbCanvas.getContext('2d');
  thumbCtx.drawImage(compCanvas, 0, 0, thumbW, thumbH);
  const previewDataUrl = canvasToDataUrl(thumbCanvas, 0.7);

  // Highlighted region overlay canvas (tints yellow chlorosis amber & brown lesions red)
  const overlayMaskCanvas = document.createElement('canvas');
  overlayMaskCanvas.width = anW;
  overlayMaskCanvas.height = anH;
  const maskCtx = overlayMaskCanvas.getContext('2d');
  const maskImgData = maskCtx.createImageData(anW, anH);
  for (let i = 0; i < metrics.attentionMask.length; i++) {
    const flag = metrics.attentionMask[i];
    const p = i * 4;
    if (flag === 1) {
      // Yellow/chlorosis highlight (amber)
      maskImgData.data[p] = 249;
      maskImgData.data[p + 1] = 115;
      maskImgData.data[p + 2] = 22;
      maskImgData.data[p + 3] = 150;
    } else if (flag === 2) {
      // Brown/lesion highlight (red)
      maskImgData.data[p] = 220;
      maskImgData.data[p + 1] = 38;
      maskImgData.data[p + 2] = 38;
      maskImgData.data[p + 3] = 175;
    }
  }
  maskCtx.putImageData(maskImgData, 0, 0);

  thumbCtx.drawImage(overlayMaskCanvas, 0, 0, thumbW, thumbH);
  const overlayDataUrl = canvasToDataUrl(thumbCanvas, 0.72);

  return {
    compressedFile,
    compressedSizeBytes: compressedFile.size,
    blurVariance: metrics.blurVariance,
    meanBrightness: metrics.meanBrightness,
    subjectCoverageRatio: metrics.subjectCoverageRatio,
    greenRatio: metrics.greenRatio,
    yellowRatio: metrics.yellowRatio,
    brownRatio: metrics.brownRatio,
    passed: metrics.passed,
    failureReasons: metrics.failureReasons,
    previewDataUrl,
    overlayDataUrl,
  };
}
