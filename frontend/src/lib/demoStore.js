// Frontend-only static demo store for GitHub Pages deployment.
// Persists interactive demo actions (reviews, survival logs, local demo scans) in browser localStorage.

const STORAGE_KEYS = {
  SCANS: 'santrascan_demo_scans_v1',
  PASSPORTS: 'santrascan_demo_passports_v1',
  USERS: 'santrascan_demo_registered_users_v1',
};

export const DEMO_ACCOUNTS = [
  {
    id: 1,
    username: 'operator',
    email: 'operator@santrascan.agri',
    phone: '9823012345',
    password: 'operator123',
    full_name: 'Ramesh Patil (नर्सरी ऑपरेटर)',
    role: 'operator',
    preferred_language: 'mr',
    badge: 'Hatla Nursery Operator',
  },
  {
    id: 2,
    username: 'reviewer',
    email: 'dr.deshmukh@ccri.gov.in',
    phone: '9422067890',
    password: 'reviewer123',
    full_name: 'Dr. S. Deshmukh (वरिष्ठ फलोत्पादन तज्ज्ञ)',
    role: 'reviewer',
    preferred_language: 'mr',
    badge: 'ICAR-CCRI Reviewer',
  },
  {
    id: 3,
    username: 'officer',
    email: 'officer.nagpur@gov.in',
    phone: '9822114433',
    password: 'officer123',
    full_name: 'V. K. Shinde (जिल्हा कृषी अधिकारी)',
    role: 'officer',
    preferred_language: 'hi',
    badge: 'Nagpur Dist. Officer',
  },
  {
    id: 4,
    username: 'admin',
    email: 'admin@santrascan.agri',
    phone: '9988776655',
    password: 'admin123',
    full_name: 'SantraScan System Administrator',
    role: 'admin',
    preferred_language: 'en',
    badge: 'Super Admin',
  },
];

const INITIAL_NURSERIES = [
  {
    id: 1,
    name: 'Hatla Containerized Citrus Nursery',
    district: 'Nagpur',
    taluka: 'Katol',
    total_scans: 2,
    certification_rate: 50.0,
    is_certified: true,
  },
  {
    id: 2,
    name: 'Kalmeshwar Mandarin Nursery',
    district: 'Nagpur',
    taluka: 'Kalmeshwar',
    total_scans: 1,
    certification_rate: 100.0,
    is_certified: true,
  },
];

const INITIAL_SCANS = [
  {
    id: 1,
    scan_uid: 'SCN-2026-0042',
    plant_uid: 'SS-NGP-2026-0042',
    batch_code: 'NGP-2026-B01',
    nursery_name: 'Hatla Containerized Citrus Nursery',
    scan_mode: 'sapling',
    growth_stage: 'Budded Sapling (11 mo)',
    variety: 'Nagpur Mandarin',
    rootstock: 'Rangpur Lime',
    symptoms_observed: 'None. Normal green foliage and straight bud joint.',
    overall_verdict: 'suitable',
    quality_score: 94,
    confidence_score: 0.94,
    growth_score: 'Strong',
    leaf_score: 'Strong',
    graft_score: 'Strong',
    primary_condition: 'Clean Foliage & Vigorous Graft Union',
    condition_category: 'healthy',
    status: 'completed',
    passport_uid: 'PSP-NGP-77421',
    created_at: '2026-10-01T09:30:00Z',
    images: [],
    recovery_advisory: {
      summary_en: 'Plant shows excellent nursery vigour. Maintain standard preventive care and avoid overwatering.',
      summary_hi: 'पौधा उत्कृष्ट नर्सरी गुणवत्ता प्रदर्शित करता है। मानक निवारक देखभाल बनाए रखें और अत्यधिक सिंचाई से बचें।',
      summary_mr: 'रोप उत्कृष्ट रोपवाटिका गुणवत्ता दर्शवते. मानक प्रतिबंधात्मक काळजी घ्या आणि अतिरिक्त पाणी देणे टाळा.',
      immediate_actions: [
        {
          title_en: 'QR Plant Passport Issuance',
          title_hi: 'क्यूआर प्लांट पासपोर्ट जारी करना',
          title_mr: 'क्यूआर प्लांट पासपोर्ट देणे',
          description_en: 'Certified for farmer orchard supply.',
          description_hi: 'प्रमाणित किसान बागवानी आपूर्ति हेतु पात्र।',
          description_mr: 'शेतकऱ्यांना विक्रीसाठी प्रमाणित.',
          urgency: 'immediate',
        },
      ],
      prevention_measures: [
        'Keep nursery polybags on raised gravel or wire-mesh benches.',
        'Disinfect grafting blades with 70% ethanol between plants.',
      ],
      recommended_reading_slugs: ['anatomy-graft-union', 'damping-off-phytophthora-nursery'],
      disclaimer: 'SantraScan Demo Preview — AI screening aid following ICAR-CCRI standards.',
    },
    weather_snapshot: {
      temperature_c: 30.2,
      relative_humidity_percent: 64.0,
      citrus_disease_risk: 'Low',
      risk_advice_en: 'Favorable nursery conditions. Standard misting and watering.',
      risk_advice_hi: 'नर्सरी के लिए अनुकूल परिस्थितियां। सामान्य सिंचाई।',
      risk_advice_mr: 'रोपवाटिकेसाठी अनुकूल हवामान. नेहमीप्रमाणे पाणी व्यवस्थापन ठेवा.',
    },
  },
  {
    id: 2,
    scan_uid: 'SCN-2026-0089',
    plant_uid: 'SS-NGP-2026-0089',
    batch_code: 'NGP-2026-B01',
    nursery_name: 'Hatla Containerized Citrus Nursery',
    scan_mode: 'sapling',
    growth_stage: 'Budded Sapling (10 mo)',
    variety: 'Nagpur Mandarin',
    rootstock: 'Rangpur Lime',
    symptoms_observed: 'Interveinal yellowing on upper leaves, mild leaf curl',
    overall_verdict: 'questionable',
    quality_score: 68,
    confidence_score: 0.76,
    growth_score: 'OK',
    leaf_score: 'OK',
    graft_score: 'Strong',
    primary_condition: 'Interveinal chlorosis (Zinc deficiency vs early mite injury)',
    condition_category: 'nutrient',
    status: 'pending_review',
    passport_uid: null,
    created_at: '2026-10-03T11:15:00Z',
    images: [],
    recovery_advisory: {
      summary_en: 'Plant requires quarantine observation. Suspected nutrient imbalance.',
      summary_hi: 'पौधे को निगरानी में रखने की आवश्यकता है। पोषक तत्वों की कमी की संभावना।',
      summary_mr: 'रोपाला देखरेखीखाली ठेवणे आवश्यक आहे. सूक्ष्मअन्नद्रव्यांची कमतरता असण्याची शक्यता.',
      immediate_actions: [
        {
          title_en: 'Isolate from Certified Lot',
          title_hi: 'प्रमाणित लॉट से अलग करें',
          title_mr: 'प्रमाणित लॉटपासून वेगळे ठेवा',
          description_en: 'Segregate for 14-21 days and re-scan after micronutrient application.',
          description_hi: '14-21 दिनों के लिए अलग रखें और सूक्ष्म पोषक तत्वों के बाद पुनः जांच करें।',
          description_mr: '१४-२१ दिवस वेगळे ठेवून सूक्ष्मअन्नद्रव्यांची फवारणी करावी.',
          urgency: 'immediate',
        },
      ],
      prevention_measures: [
        'Do not distribute until expert review confirms.',
        'Check potting mix pH (target 6.5-7.5).',
      ],
      recommended_reading_slugs: ['zinc-iron-deficiency-citrus', 'micro-drip-irrigation-fertigation'],
      disclaimer: 'Under expert review queue.',
    },
    weather_snapshot: {
      temperature_c: 31.4,
      relative_humidity_percent: 68.0,
      citrus_disease_risk: 'Low',
      risk_advice_en: 'Favorable nursery conditions. Monitor tender shoots for chlorosis.',
      risk_advice_hi: 'नर्सरी के लिए अनुकूल परिस्थितियां। नई पत्तियों की निगरानी करें।',
      risk_advice_mr: 'अनुकूल हवामान. कोवळ्या पालवीवर पिवळेपणा तपासत रहा.',
    },
  },
  {
    id: 3,
    scan_uid: 'SCN-2026-0114',
    plant_uid: 'SS-NGP-2026-0114',
    batch_code: 'NGP-2026-B02',
    nursery_name: 'Kalmeshwar Mandarin Nursery',
    scan_mode: 'sapling',
    growth_stage: 'Budded Sapling (9 mo)',
    variety: 'Nagpur Mandarin',
    rootstock: 'Rough Lemon (Jambhiri)',
    symptoms_observed: 'Collar dark lesions, leaf wilting, stem canker marks',
    overall_verdict: 'reject',
    quality_score: 32,
    confidence_score: 0.92,
    growth_score: 'Weak',
    leaf_score: 'Weak',
    graft_score: 'Weak',
    primary_condition: 'Phytophthora Damping-off & Stem Lesions',
    condition_category: 'disease',
    status: 'completed',
    passport_uid: null,
    created_at: '2026-10-04T15:40:00Z',
    images: [],
    recovery_advisory: {
      summary_en: 'Do NOT plant or distribute. High risk of pathogen contamination.',
      summary_hi: 'रोपण या वितरण न करें। कवक रोग का उच्च जोखिम।',
      summary_mr: 'लागवड किंवा विक्री करू नका. रोगाचा प्रादुर्भाव पसरण्याचा मोठा धोका आहे.',
      immediate_actions: [
        {
          title_en: 'Quarantine & Destruction Protocol',
          title_hi: 'पृथक्करण और निस्तारण',
          title_mr: 'क्वारंटाईन व सुरक्षित विल्हेवाट',
          description_en: 'Immediately remove diseased sapling from nursery beds and safely dispose to prevent spread.',
          description_hi: 'नर्सरी क्यारियों से तुरंत निकालें और सुरक्षित निस्तारण करें।',
          description_mr: 'रोपवाटिकेमधून बाधित रोप त्वरित काढून नष्ट करा.',
          urgency: 'immediate',
        },
      ],
      prevention_measures: [
        'Sterilize potting mix via solarization.',
        'Keep polybags on raised gravel benches.',
      ],
      recommended_reading_slugs: ['damping-off-phytophthora-nursery', 'citrus-canker-xanthomonas'],
      disclaimer: 'CRITICAL: Rejected material must never be sold to farmers.',
    },
    weather_snapshot: {
      temperature_c: 29.8,
      relative_humidity_percent: 78.0,
      citrus_disease_risk: 'High',
      risk_advice_en: 'High humidity detected (>75%). Elevated risk of Phytophthora foliar blight & damping-off.',
      risk_advice_hi: 'उच्च आर्द्रता (>75%)। फाइटोफ्थोरा और डैम्पिंग-ऑफ का उच्च जोखिम।',
      risk_advice_mr: 'हवेतील जास्त आर्द्रता (>७५%). फायटोफ्थोरा व मर रोगाचा प्रादुर्भाव वाढण्याची शक्यता.',
    },
  },
];

const INITIAL_PASSPORTS = {
  'PSP-NGP-77421': {
    passport_uid: 'PSP-NGP-77421',
    plant_uid: 'SS-NGP-2026-0042',
    scan_uid: 'SCN-2026-0042',
    nursery_name: 'Hatla Containerized Citrus Nursery',
    batch_code: 'NGP-2026-B01',
    variety: 'Nagpur Mandarin (Santra)',
    rootstock: 'Rangpur Lime',
    verdict: 'suitable',
    review_status: 'Direct AI Certified (Demo)',
    issue_date: '01 Oct 2026',
    verification_hash: '8A4F9C21E7B04D12',
    survival_status: 'alive',
    growth_score: 'Strong',
    leaf_score: 'Strong',
    graft_score: 'Strong',
    primary_condition: 'Clean Foliage & Vigorous Graft Union',
    survival_logs: [
      {
        id: 1,
        farmer_name: 'Ganesh Wankhede (शेतकरी, काटोल)',
        status: 'alive',
        days_since_planting: 45,
        orchard_location: 'Katol Orchard Block 4',
        notes: 'All saplings from batch B01 established healthy new flush with 100% survival rate.',
        created_at: '05 Oct 2026',
      },
    ],
    disclaimer:
      'SantraScan Static Demo Passport — In static GitHub Pages mode, updates are saved locally in your browser.',
  },
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function getDemoScans({ statusFilter = 'all', modeFilter = 'all', search = '' } = {}) {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  return scans.filter((s) => {
    if (statusFilter !== 'all' && s.overall_verdict !== statusFilter) return false;
    if (modeFilter !== 'all' && s.scan_mode !== modeFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const match =
        s.scan_uid?.toLowerCase().includes(q) ||
        s.plant_uid?.toLowerCase().includes(q) ||
        s.variety?.toLowerCase().includes(q) ||
        s.primary_condition?.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });
}

export function getDemoScanById(id) {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  return scans.find((s) => String(s.id) === String(id)) || null;
}

export function saveScreenedScan(screeningResult, metadata, clientSubmissionId, syncStatus = 'local_only') {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);

  // Idempotent guard: never create duplicate records for the same clientSubmissionId
  if (clientSubmissionId) {
    const existing = scans.find((s) => s.clientSubmissionId === clientSubmissionId);
    if (existing) return existing;
  }

  const verdictMap = {
    healthy: 'suitable',
    needs_review: 'questionable',
    reject: 'reject',
  };
  const mappedVerdict = verdictMap[screeningResult.verdict] || 'questionable';
  const lowConfidence = screeningResult.confidence < 0.72;
  const routesToReview = mappedVerdict === 'questionable' || lowConfidence;
  const finalVerdict = routesToReview && mappedVerdict === 'suitable' ? 'questionable' : mappedVerdict;

  const nextId = scans.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;
  const passportUid =
    finalVerdict === 'suitable' && !routesToReview
      ? `PSP-SCR-${String(nextId).padStart(4, '0')}`
      : null;

  const isServerAi = screeningResult.analysisMethod === 'server_ai';
  const primaryCondition =
    screeningResult.matchedDiseaseCodes.length > 0
      ? `Visual Signals Match: ${screeningResult.matchedDiseaseCodes.join(', ')} (Screening Aid)`
      : finalVerdict === 'suitable'
      ? 'Healthy Foliage & Framing Signals (Visual Screening)'
      : 'Borderline Image Quality or Low Canopy Signal (Needs Review)';

  const newScan = {
    id: nextId,
    clientSubmissionId,
    syncStatus,
    analysisMethod: screeningResult.analysisMethod,
    scan_uid: `SCN-${new Date().getFullYear()}-${String(nextId).padStart(4, '0')}`,
    plant_uid: metadata.plantUid,
    batch_code: metadata.batchCode,
    nursery_name: metadata.nurseryName || 'Hatla Containerized Citrus Nursery',
    scan_mode: metadata.scanMode,
    growth_stage: metadata.growthStage || 'Budded Sapling',
    variety: metadata.variety,
    rootstock: metadata.rootstock,
    symptoms_observed: metadata.symptomsObserved || 'None reported',
    overall_verdict: finalVerdict,
    quality_score: screeningResult.qualityScore,
    confidence_score: screeningResult.confidence,
    growth_score: screeningResult.growthScore,
    leaf_score: screeningResult.leafScore,
    graft_score: screeningResult.graftScore,
    primary_condition: primaryCondition,
    matched_disease_codes: screeningResult.matchedDiseaseCodes,
    visual_observations: screeningResult.visualObservations,
    why_explanation: screeningResult.whyExplanation,
    per_angle_results: screeningResult.perAngle,
    status: routesToReview ? 'pending_review' : 'completed',
    passport_uid: passportUid,
    created_at: new Date().toISOString(),
    images: (screeningResult.perAngle || [])
      .filter((a) => a.previewDataUrl)
      .map((a) => ({
        view_type: a.view,
        file_path: a.previewDataUrl,
        heatmap_path: a.overlayDataUrl || a.previewDataUrl,
        blur_score: a.blurVariance,
        quality_passed: a.passed,
      })),
    recovery_advisory: {
      summary_en: isServerAi
        ? 'AI server assessment completed. Review visual observations and consult an expert for statutory confirmation.'
        : 'Client-side HSV visual screening completed (AI backend not connected yet). Review measured color/blur signals and consult an agricultural officer for confirmation.',
      summary_hi: isServerAi
        ? 'सर्वर AI मूल्यांकन पूर्ण। दृश्य संकेतों की समीक्षा करें और विशेषज्ञ से पुष्टि कराएं।'
        : 'ब्राउज़र HSV विजुअल स्क्रीनिंग पूर्ण (AI बैकएंड अभी जुड़ा नहीं है)। मापे गए संकेतों की समीक्षा करें और कृषि विशेषज्ञ से पुष्टि कराएं।',
      summary_mr: isServerAi
        ? 'सर्व्हर AI तपासणी पूर्ण. निरीक्षणांची पडताळणी करा आणि कृषी तज्ज्ञांचा सल्ला घ्या.'
        : 'ब्राउझर HSV प्राथमिक तपासणी पूर्ण (AI बॅकएंड अद्याप जोडलेला नाही). मोजलेल्या संकेतांची पाहणी करा आणि कृषी तज्ज्ञांकडून खात्री करा.',
      immediate_actions: routesToReview
        ? [
            {
              title_en: 'Routed to Expert Review Queue',
              title_hi: 'विशेषज्ञ समीक्षा कतार में भेजा गया',
              title_mr: 'तज्ज्ञ तपासणी रांगेत पाठवले',
              description_en:
                'Borderline quality or visual anomaly signals detected. Keep sapling segregated until reviewed.',
              description_hi: 'सीमांत गुणवत्ता या संदिग्ध लक्षण मिले। समीक्षा तक पौधे को अलग रखें।',
              description_mr: 'मध्यम गुणवत्ता किंवा संशयास्पद लक्षणे आढळली. तज्ज्ञांच्या तपासणीपर्यंत रोप वेगळे ठेवा.',
              urgency: 'immediate',
            },
          ]
        : [
            {
              title_en: 'Standard Nursery Hygiene',
              title_hi: 'मानक नर्सरी स्वच्छता',
              title_mr: 'मानक रोपवाटिका स्वच्छता',
              description_en: 'Maintain raised benches, clean drip scheduling, and periodic scouting.',
              description_hi: 'ऊंचे बेंच और संतुलित सिंचाई बनाए रखें।',
              description_mr: 'उंच मांडव व संतुलित पाणी व्यवस्थापन ठेवा.',
              urgency: 'seasonal',
            },
          ],
      prevention_measures: [
        'Keep polybags on raised gravel or wire-mesh benches to prevent soil-borne Phytophthora splash.',
        'Disinfect grafting tools with 70% ethanol between saplings.',
      ],
      recommended_reading_slugs:
        screeningResult.matchedDiseaseCodes.length > 0
          ? ['damping-off-phytophthora-nursery', 'citrus-canker-xanthomonas', 'zinc-iron-deficiency-citrus']
          : ['anatomy-graft-union', 'damping-off-phytophthora-nursery'],
      disclaimer: 'Screening aid. Confirm with an agriculture expert or lab.',
    },
    weather_snapshot: null,
  };

  try {
    writeStorage(STORAGE_KEYS.SCANS, [newScan, ...scans]);
  } catch {
    // If localStorage quota is tight because of thumbnails, retry storing without embedded data URLs
    const compactScan = { ...newScan, images: [], per_angle_results: (newScan.per_angle_results || []).map(({ previewDataUrl: _p, overlayDataUrl: _o, ...rest }) => rest) };
    writeStorage(STORAGE_KEYS.SCANS, [compactScan, ...scans]);
  }

  if (passportUid) {
    const passports = readStorage(STORAGE_KEYS.PASSPORTS, INITIAL_PASSPORTS);
    passports[passportUid] = {
      passport_uid: passportUid,
      plant_uid: newScan.plant_uid,
      scan_uid: newScan.scan_uid,
      nursery_name: newScan.nursery_name,
      batch_code: newScan.batch_code,
      variety: newScan.variety,
      rootstock: newScan.rootstock,
      verdict: finalVerdict,
      review_status: isServerAi ? 'AI Screened' : 'Browser Visual Screening (Unverified)',
      issue_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      verification_hash: (clientSubmissionId || String(nextId)).replace(/-/g, '').slice(0, 16).toUpperCase(),
      survival_status: 'alive',
      growth_score: newScan.growth_score,
      leaf_score: newScan.leaf_score,
      graft_score: newScan.graft_score,
      primary_condition: newScan.primary_condition,
      survival_logs: [],
      disclaimer: 'Screening aid. Confirm with an agriculture expert or lab.',
    };
    writeStorage(STORAGE_KEYS.PASSPORTS, passports);
  }

  return newScan;
}

export function getDemoReviewQueue() {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  return scans
    .filter((s) => s.overall_verdict === 'questionable' || s.status === 'pending_review')
    .map((s) => ({
      scan_id: s.id,
      scan_uid: s.scan_uid,
      plant_uid: s.plant_uid,
      batch_code: s.batch_code,
      nursery_name: s.nursery_name,
      variety: s.variety,
      rootstock: s.rootstock,
      overall_verdict: s.overall_verdict,
      confidence_score: s.confidence_score,
      growth_score: s.growth_score,
      leaf_score: s.leaf_score,
      graft_score: s.graft_score,
      primary_condition: s.primary_condition,
      symptoms_observed: s.symptoms_observed,
      created_at: s.created_at,
      images: s.images || [],
    }));
}

export function submitDemoReview(scanId, { expert_verdict }) {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  let passportUid = null;

  const updated = scans.map((s) => {
    if (String(s.id) !== String(scanId)) return s;
    if (expert_verdict === 'suitable') {
      passportUid = s.passport_uid || `PSP-EXP-${String(s.id).padStart(4, '0')}`;
    }
    return {
      ...s,
      overall_verdict: expert_verdict,
      status: 'reviewed',
      passport_uid: passportUid || s.passport_uid,
    };
  });
  writeStorage(STORAGE_KEYS.SCANS, updated);

  if (passportUid) {
    const targetScan = updated.find((s) => String(s.id) === String(scanId));
    const passports = readStorage(STORAGE_KEYS.PASSPORTS, INITIAL_PASSPORTS);
    if (!passports[passportUid] && targetScan) {
      passports[passportUid] = {
        passport_uid: passportUid,
        plant_uid: targetScan.plant_uid,
        scan_uid: targetScan.scan_uid,
        nursery_name: targetScan.nursery_name,
        batch_code: targetScan.batch_code,
        variety: targetScan.variety,
        rootstock: targetScan.rootstock,
        verdict: 'suitable',
        review_status: 'Expert Verified (Demo Session)',
        issue_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        verification_hash: `EXP${String(targetScan.id).padStart(4, '0')}CCRI2026`,
        survival_status: 'alive',
        growth_score: targetScan.growth_score,
        leaf_score: targetScan.leaf_score,
        graft_score: targetScan.graft_score,
        primary_condition: targetScan.primary_condition,
        survival_logs: [],
        disclaimer:
          'SantraScan Static Demo Passport — Stored locally in your browser for demonstration.',
      };
      writeStorage(STORAGE_KEYS.PASSPORTS, passports);
    }
  }

  return { status: 'success', final_verdict: expert_verdict, passport_uid: passportUid };
}

export function getDemoPassport(passportUid) {
  const passports = readStorage(STORAGE_KEYS.PASSPORTS, INITIAL_PASSPORTS);
  return passports[passportUid] || null;
}

export function addDemoSurvivalLog(passportUid, payload) {
  const passports = readStorage(STORAGE_KEYS.PASSPORTS, INITIAL_PASSPORTS);
  const passport = passports[passportUid];
  if (!passport) return null;

  const newLog = {
    id: Date.now(),
    farmer_name: payload.farmer_name,
    status: payload.status,
    days_since_planting: payload.days_since_planting,
    orchard_location: payload.orchard_location || 'Nagpur',
    notes: payload.notes,
    created_at: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  };

  passport.survival_status = payload.status;
  passport.survival_logs = [newLog, ...(passport.survival_logs || [])];
  passports[passportUid] = passport;
  writeStorage(STORAGE_KEYS.PASSPORTS, passports);
  return passport;
}

export function getDemoDashboardData() {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  const passports = readStorage(STORAGE_KEYS.PASSPORTS, INITIAL_PASSPORTS);
  const passportValues = Object.values(passports);

  const suitableCount = scans.filter((s) => ['suitable', 'healthy_looking'].includes(s.overall_verdict)).length;
  const questionableCount = scans.filter((s) => ['questionable', 'warning_signs'].includes(s.overall_verdict)).length;
  const rejectCount = scans.filter((s) => ['reject', 'significant_concern'].includes(s.overall_verdict)).length;
  const unhealthyCount = questionableCount + rejectCount;
  const pendingReviews = scans.filter((s) => s.status === 'pending_review').length;
  const alivePassports = passportValues.filter((p) => p.survival_status === 'alive').length;
  const survivalRate =
    passportValues.length > 0 ? Math.round((alivePassports / passportValues.length) * 1000) / 10 : 100.0;

  const qualityScores = scans.map((s) => {
    if (typeof s.quality_score === 'number') return s.quality_score;
    return Math.round((s.confidence_score || 0.5) * 100);
  });
  const avgQualityScore =
    qualityScores.length > 0
      ? Math.round(qualityScores.reduce((acc, v) => acc + v, 0) / qualityScores.length)
      : 0;

  const conditionMap = {};
  scans.forEach((s) => {
    const key = s.primary_condition || 'Unclassified';
    conditionMap[key] = (conditionMap[key] || 0) + 1;
  });

  return {
    summary: {
      total_scans: scans.length,
      suitable_count: suitableCount,
      questionable_count: questionableCount,
      reject_count: rejectCount,
      unhealthy_count: unhealthyCount,
      average_quality_score: avgQualityScore,
      pending_reviews: pendingReviews,
      passports_issued: passportValues.length,
      field_survival_rate: survivalRate,
    },
    disease_distribution: Object.entries(conditionMap).map(([name, count]) => ({ name, count })),
    nursery_performance: INITIAL_NURSERIES,
    recent_scans: scans.map((s) => ({
      id: s.id,
      scan_uid: s.scan_uid,
      plant_uid: s.plant_uid,
      variety: s.variety,
      verdict: s.overall_verdict,
      quality_score: s.quality_score ?? Math.round((s.confidence_score || 0) * 100),
      confidence: s.confidence_score,
      passport_uid: s.passport_uid,
      created_at: new Date(s.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    })),
  };
}

export function getRegisteredDemoUsers() {
  return readStorage(STORAGE_KEYS.USERS, []);
}

export function saveRegisteredDemoUser(user) {
  const users = readStorage(STORAGE_KEYS.USERS, []);
  users.push(user);
  writeStorage(STORAGE_KEYS.USERS, users);
}
