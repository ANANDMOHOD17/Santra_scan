/**
 * SantraScan k6 Load Test Suite (5k, 20k, 50k virtual users + spike + 30m soak)
 *
 * Usage examples:
 *   BASE_URL=https://anandmohod17.github.io/Santra_scan API_URL=https://api.santrascan.example k6 run --env PROFILE=ramp_5k infra/load-tests/k6-santrascan.js
 *   PROFILE options: ramp_5k | ramp_20k | ramp_50k | spike | soak_30m
 */

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'https://anandmohod17.github.io/Santra_scan';
const API_URL = __ENV.API_URL || '';
const PROFILE = __ENV.PROFILE || 'ramp_5k';

const PROFILES = {
  ramp_5k: {
    stages: [
      { duration: '2m', target: 5000 },
      { duration: '3m', target: 5000 },
      { duration: '1m', target: 0 },
    ],
  },
  ramp_20k: {
    stages: [
      { duration: '3m', target: 20000 },
      { duration: '5m', target: 20000 },
      { duration: '2m', target: 0 },
    ],
  },
  ramp_50k: {
    stages: [
      { duration: '5m', target: 50000 },
      { duration: '10m', target: 50000 },
      { duration: '2m', target: 0 },
    ],
  },
  spike: {
    stages: [
      { duration: '1m', target: 1000 },
      { duration: '30s', target: 50000 },
      { duration: '3m', target: 50000 },
      { duration: '1m', target: 0 },
    ],
  },
  soak_30m: {
    stages: [
      { duration: '2m', target: 10000 },
      { duration: '30m', target: 10000 },
      { duration: '2m', target: 0 },
    ],
  },
};

export const options = {
  ...(PROFILES[PROFILE] || PROFILES.ramp_5k),
  thresholds: {
    http_req_failed: ['rate<0.005'], // < 0.5% errors
    'http_req_duration{kind:read}': ['p(95)<300'],
    'http_req_duration{kind:write}': ['p(95)<800'],
  },
};

export default function () {
  // 1. Static CDN / Orange Book shell read
  const homeRes = http.get(`${BASE_URL}/`, { tags: { kind: 'read', route: 'app_shell' } });
  check(homeRes, { 'app shell 200': (r) => r.status === 200 });

  if (API_URL) {
    // 2. Shared cached taluka weather read
    const weatherRes = http.get(`${API_URL}/api/v1/weather?taluka=katol`, {
      tags: { kind: 'read', route: 'weather' },
    });
    check(weatherRes, { 'weather 200': (r) => r.status === 200 });

    // 3. Public read-only QR passport verify
    const passRes = http.get(`${API_URL}/api/v1/passports/NGP-2026-0001`, {
      tags: { kind: 'read', route: 'passport_verify' },
    });
    check(passRes, { 'passport 200/404': (r) => r.status === 200 || r.status === 404 });

    // 4. Write path sample (~10% of users submit a scan)
    if (Math.random() < 0.1) {
      const uuid = `11111111-1111-4111-8111-${String(Math.floor(Math.random() * 1e12)).padStart(12, '0')}`;
      const scanRes = http.post(
        `${API_URL}/api/v1/scans/sync`,
        JSON.stringify({
          client_submission_id: uuid,
          scan_mode: 'sapling',
          plant_uid: 'SS-LOAD-001',
          batch_code: 'NGP-2026-LOAD',
          variety: 'Nagpur Mandarin (Santra)',
          rootstock: 'Rangpur Lime',
          location_consent: false,
          image_keys: [{ angle: 'whole', storage_key: `scans/${uuid}/whole.jpg`, byte_size: 245000 }],
        }),
        { headers: { 'Content-Type': 'application/json' }, tags: { kind: 'write', route: 'scan_sync' } }
      );
      check(scanRes, { 'scan 202 or 429': (r) => r.status === 202 || r.status === 429 });
    }
  }

  sleep(1);
}
