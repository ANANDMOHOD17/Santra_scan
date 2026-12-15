import { describe, it, expect, beforeEach } from 'vitest';
import { saveScreenedScan, getDemoScans, getDemoReviewQueue } from '../lib/demoStore';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe('demoStore idempotent submission and review routing', () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it('deduplicates submissions by clientSubmissionId', () => {
    const screening = {
      verdict: 'healthy',
      qualityScore: 92,
      confidence: 0.84,
      growthScore: 'Strong',
      leafScore: 'Strong',
      graftScore: 'Strong',
      analysisMethod: 'client_hsv_heuristic',
      matchedDiseaseCodes: [],
      visualObservations: ['Measured green canopy ratio (HSV): 78%'],
      whyExplanation: 'Healthy green canopy.',
      perAngle: [],
    };
    const meta = {
      plantUid: 'SS-TEST-01',
      batchCode: 'NGP-2026-B01',
      scanMode: 'sapling',
      variety: 'Nagpur Mandarin',
      rootstock: 'Rangpur Lime',
    };

    const first = saveScreenedScan(screening, meta, 'uuid-1234', 'local_only');
    const countAfterFirst = getDemoScans().length;
    const second = saveScreenedScan(screening, meta, 'uuid-1234', 'local_only');
    const countAfterSecond = getDemoScans().length;

    expect(second.id).toBe(first.id);
    expect(countAfterSecond).toBe(countAfterFirst);
  });

  it('routes low-confidence screening automatically to the expert review queue', () => {
    const lowConf = {
      verdict: 'healthy',
      qualityScore: 70,
      confidence: 0.62,
      growthScore: 'OK',
      leafScore: 'OK',
      graftScore: 'Strong',
      analysisMethod: 'client_hsv_heuristic',
      matchedDiseaseCodes: ['NUT-ZN'],
      visualObservations: ['Low sharpness lowered confidence'],
      whyExplanation: 'Borderline quality.',
      perAngle: [],
    };
    const saved = saveScreenedScan(
      lowConf,
      {
        plantUid: 'SS-LOW-99',
        batchCode: 'NGP-2026-B01',
        scanMode: 'sapling',
        variety: 'Nagpur Mandarin',
        rootstock: 'Rangpur Lime',
      },
      'uuid-low-99',
      'queued_offline'
    );

    expect(saved.overall_verdict).toBe('questionable');
    expect(saved.status).toBe('pending_review');
    expect(getDemoReviewQueue().some((q) => q.scan_id === saved.id)).toBe(true);
  });
});
