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

export function createDemoScanPreview(formValues) {
  const scans = readStorage(STORAGE_KEYS.SCANS, INITIAL_SCANS);
  const sym = (formValues.symptomsObserved || '').toLowerCase();

  let verdict = 'suitable';
  let confidence = 0.91;
  let growth = 'Strong';
  let leaf = 'Strong';
  let graft = 'Strong';
  let condition = 'Healthy Nursery Sapling (Demo Preview)';
  let summaryEn = 'Demo preview completed. Sapling metadata shows standard nursery parameters.';
  let summaryHi = 'डेमो पूर्वावलोकन पूर्ण। पौधे का विवरण सामान्य नर्सरी मानकों के अनुरूप है।';
  let summaryMr = 'डेमो तपासणी पूर्ण. रोपाची माहिती नर्सरी निकषांनुसार योग्य आहे.';
  let slugs = ['anatomy-graft-union', 'damping-off-phytophthora-nursery'];

  if (sym.includes('canker') || sym.includes('gum') || sym.includes('damping') || sym.includes('greening') || sym.includes('loose')) {
    verdict = 'reject';
    confidence = 0.89;
    leaf = 'Weak';
    graft = sym.includes('loose') || sym.includes('graft') ? 'Weak' : 'OK';
    growth = 'OK';
    condition = 'Reported Severe Symptom Flagged (Demo Preview)';
    summaryEn = 'Symptoms noted require quarantine isolation and laboratory verification.';
    summaryHi = 'दर्ज लक्षणों के लिए पृथक्करण और प्रयोगशाला जांच आवश्यक है।';
    summaryMr = 'नोंदवलेल्या लक्षणांसाठी रोप वेगळे ठेवून प्रयोगशाळेत तपासणी करणे आवश्यक आहे.';
    slugs = ['damping-off-phytophthora-nursery', 'citrus-canker-xanthomonas'];
  } else if (sym.includes('yellow') || sym.includes('pale') || sym.includes('curl') || sym.includes('spot')) {
    verdict = 'questionable';
    confidence = 0.77;
    leaf = 'OK';
    condition = 'Possible Micronutrient / Foliar Stress (Demo Preview)';
    summaryEn = 'Queued for horticultural expert review based on reported symptoms.';
    summaryHi = 'दर्ज लक्षणों के आधार पर विशेषज्ञ समीक्षा के लिए कतारबद्ध।';
    summaryMr = 'लक्षणांनुसार तज्ज्ञांच्या तपासणीसाठी रांगेत ठेवले आहे.';
    slugs = ['zinc-iron-deficiency-citrus', 'micro-drip-irrigation-fertigation'];
  }

  const nextId = scans.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;
  const passportUid = verdict === 'suitable' ? `PSP-DEMO-${String(nextId).padStart(4, '0')}` : null;
  const newScan = {
    id: nextId,
    scan_uid: `SCN-DEMO-${String(nextId).padStart(4, '0')}`,
    plant_uid: formValues.plantUid,
    batch_code: formValues.batchCode,
    nursery_name: 'Hatla Containerized Citrus Nursery (Demo)',
    scan_mode: formValues.scanMode,
    growth_stage: formValues.growthStage || 'Budded Sapling',
    variety: formValues.variety,
    rootstock: formValues.rootstock,
    symptoms_observed: formValues.symptomsObserved || 'No symptoms entered',
    overall_verdict: verdict,
    confidence_score: confidence,
    growth_score: growth,
    leaf_score: leaf,
    graft_score: graft,
    primary_condition: condition,
    status: verdict === 'questionable' ? 'pending_review' : 'completed',
    passport_uid: passportUid,
    created_at: new Date().toISOString(),
    images: [],
    recovery_advisory: {
      summary_en: summaryEn,
      summary_hi: summaryHi,
      summary_mr: summaryMr,
      immediate_actions: [
        {
          title_en: 'Static Demo Notice',
          title_hi: 'स्टैटिक डेमो सूचना',
          title_mr: 'स्टॅटिक डेमो सूचना',
          description_en:
            'Real OpenCV blur/color analysis and Grad-CAM heatmaps require a connected backend server. This record is stored in browser localStorage.',
          description_hi:
            'वास्तविक OpenCV और Grad-CAM विश्लेषण के लिए बैकएंड सर्वर आवश्यक है। यह रिकॉर्ड आपके ब्राउज़र में सहेजा गया है।',
          description_mr:
            'प्रत्यक्ष OpenCV आणि Grad-CAM विश्लेषणासाठी बॅकएंड सर्व्हर आवश्यक आहे. ही नोंद तुमच्या ब्राउझरमध्ये जतन केली आहे.',
          urgency: 'immediate',
        },
      ],
      prevention_measures: [
        'Follow ICAR-CCRI nursery sanitation and raised-bench protocols.',
      ],
      recommended_reading_slugs: slugs,
      disclaimer: 'GitHub Pages Static Demo Preview — Not a live server AI assessment.',
    },
    weather_snapshot: null,
  };

  writeStorage(STORAGE_KEYS.SCANS, [newScan, ...scans]);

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
      verdict: 'suitable',
      review_status: 'Demo Session Preview',
      issue_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      verification_hash: `DEMO${String(nextId).padStart(4, '0')}CCRI2026`,
      survival_status: 'alive',
      growth_score: growth,
      leaf_score: leaf,
      graft_score: graft,
      primary_condition: condition,
      survival_logs: [],
      disclaimer:
        'SantraScan Static Demo Passport — Stored locally in your browser for demonstration.',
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
  const pendingReviews = scans.filter((s) => s.status === 'pending_review').length;
  const alivePassports = passportValues.filter((p) => p.survival_status === 'alive').length;
  const survivalRate =
    passportValues.length > 0 ? Math.round((alivePassports / passportValues.length) * 1000) / 10 : 100.0;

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
      pending_reviews: pendingReviews,
      passports_issued: passportValues.length,
      field_survival_rate: survivalRate,
    },
    disease_distribution: Object.entries(conditionMap).map(([name, count]) => ({ name, count })),
    nursery_performance: INITIAL_NURSERIES,
    recent_scans: scans.slice(0, 5).map((s) => ({
      id: s.id,
      scan_uid: s.scan_uid,
      variety: s.variety,
      verdict: s.overall_verdict,
      confidence: s.confidence_score,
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
