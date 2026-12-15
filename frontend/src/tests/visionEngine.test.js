import { describe, it, expect } from 'vitest';
import {
  rgbToHsv,
  computeLaplacianVariance,
  analyzeImagePixels,
  synthesizeFourAngleScreening,
} from '../lib/visionEngine';

function makeRgbaFrame(width, height, pixelFn) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixelFn(x, y);
      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  return data;
}

describe('visionEngine quality gate and HSV screening', () => {
  it('converts RGB to expected HSV hue ranges', () => {
    const [hg] = rgbToHsv(30, 150, 40);
    expect(hg).toBeGreaterThan(100);
    expect(hg).toBeLessThan(140);

    const [hy] = rgbToHsv(220, 210, 30);
    expect(hy).toBeGreaterThan(45);
    expect(hy).toBeLessThan(65);
  });

  it('computes 0 Laplacian variance on flat image and high variance on sharp edges', () => {
    const flat = new Float32Array(20 * 20).fill(120);
    expect(computeLaplacianVariance(flat, 20, 20)).toBe(0);

    const sharp = new Float32Array(20 * 20);
    for (let i = 0; i < sharp.length; i++) {
      sharp[i] = i % 2 === 0 ? 40 : 200;
    }
    expect(computeLaplacianVariance(sharp, 20, 20)).toBeGreaterThan(100);
  });

  it('flags blurry, dark, bright, and tiny-subject frames in quality gate', () => {
    const dark = makeRgbaFrame(32, 32, () => [10, 10, 10]);
    const darkMetrics = analyzeImagePixels(dark, 32, 32);
    expect(darkMetrics.passed).toBe(false);
    expect(darkMetrics.failureReasons).toContain('too_dark');
    expect(darkMetrics.failureReasons).toContain('blurry');
    expect(darkMetrics.failureReasons).toContain('subject_too_small');

    const bright = makeRgbaFrame(32, 32, () => [250, 250, 250]);
    const brightMetrics = analyzeImagePixels(bright, 32, 32);
    expect(brightMetrics.passed).toBe(false);
    expect(brightMetrics.failureReasons).toContain('too_bright');
  });

  it('passes crisp green foliage and yields healthy classification across 4 agreeing angles', () => {
    const crispLeaf = makeRgbaFrame(48, 48, (x, y) =>
      (x + y) % 3 === 0 ? [25, 110, 35] : [55, 175, 65]
    );
    const metrics = analyzeImagePixels(crispLeaf, 48, 48);
    expect(metrics.passed).toBe(true);
    expect(metrics.greenRatio).toBeGreaterThan(0.8);

    const result = synthesizeFourAngleScreening({
      whole_plant: metrics,
      leaf_closeup: metrics,
      graft_joint: metrics,
      fruit_shoot: metrics,
    });
    expect(result.verdict).toBe('healthy');
    expect(result.qualityScore).toBeGreaterThanOrEqual(80);
    expect(result.confidence).toBeGreaterThan(0.75);
    expect(result.matchedDiseaseCodes).toEqual([]);
  });

  it('flags severe brown lesions and routes low-quality photos to needs_review', () => {
    const brownSpot = makeRgbaFrame(48, 48, (x, y) =>
      (x + y) % 2 === 0 ? [120, 65, 25] : [90, 45, 15]
    );
    const brownMetrics = analyzeImagePixels(brownSpot, 48, 48);
    expect(brownMetrics.passed).toBe(true);

    const rejectRes = synthesizeFourAngleScreening({
      whole_plant: brownMetrics,
      leaf_closeup: brownMetrics,
      graft_joint: brownMetrics,
      fruit_shoot: brownMetrics,
    });
    expect(rejectRes.verdict).toBe('reject');
    expect(rejectRes.matchedDiseaseCodes).toContain('PHY-GUMM');

    const blurryYellow = {
      blurVariance: 10,
      meanBrightness: 120,
      subjectCoverageRatio: 0.3,
      greenRatio: 0.25,
      yellowRatio: 0.16,
      brownRatio: 0.01,
      passed: false,
      failureReasons: ['blurry'],
    };
    const reviewRes = synthesizeFourAngleScreening({
      whole_plant: blurryYellow,
      leaf_closeup: blurryYellow,
      graft_joint: blurryYellow,
      fruit_shoot: blurryYellow,
    });
    expect(reviewRes.verdict).toBe('needs_review');
    expect(reviewRes.confidence).toBeLessThan(0.75);
  });
});
