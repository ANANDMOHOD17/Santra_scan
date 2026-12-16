# SantraScan — Smart Orange Sapling Quality Assessment

**SantraScan** is an offline-capable, trilingual (**English**, **हिंदी**, **मराठी**) web application and production backend blueprint built for citrus nurseries, horticulture officers, and orange growers in **Vidarbha, Maharashtra**.

- **Live Website (GitHub Pages):** [https://anandmohod17.github.io/Santra_scan/](https://anandmohod17.github.io/Santra_scan/)
- **GitHub Repository:** [https://github.com/ANANDMOHOD17/Santra_scan](https://github.com/ANANDMOHOD17/Santra_scan)

---

## Key Features

- **Design System & Accessibility:** Vidarbha agricultural palette (`#14532D` green, `#F97316` Nagpur orange, `#F8FAF5` paper), Light / Dark / high-contrast Outdoor Sunlight modes, Devanagari-ready typography, mobile bottom navigation, `>= 48px` touch targets, modal focus trapping, and reduced-motion support.
- **Trilingual UI (EN / HI / MR):** First-visit language chooser modal plus navbar switcher, backed by automated i18n key-parity Vitest tests (`frontend/src/tests/i18n.test.js`).
- **4-Angle Guided Sapling Screening:** Whole Plant, Leaf Close-Up, Graft Union, and New Shoot capture/upload with camera permission/no-camera fallbacks, client-side Canvas compression & automatic EXIF/GPS stripping (unless optional farmer consent is enabled), Laplacian blur/brightness/subject quality gate with trilingual retake tips, and deterministic HSV visual screening (`frontend/src/lib/visionEngine.js`).
- **Honest AI State & Offline Sync Queue:** Never generates fake AI scores or random confidences. When no inference API is configured (`VITE_API_URL`), clearly labels browser-side screening as a transparent HSV heuristic aid, generates idempotent UUIDs (`client_submission_id`), and queues scans offline for sync.
- **Disease Detection & Orange Book:** Separates visual screening observations from confirmed lab diagnoses (`"Screening aid. Confirm with an agriculture expert or lab."`), includes 26+ trilingual Orange Book guides (lazy-loaded), interactive Citrus Anatomy diagram, and 12-month Ambia/Mrig Bahar calendar.
- **Dashboard, Voice Readout, PDF & QR Plant Passport:** Charts & KPIs computed from stored scans, browser speech synthesis (`mr-IN` / `hi-IN` / `en-IN`) with play/pause/stop and speed control, downloadable `jspdf` Scan & Passport PDFs, and real QR codes encoding `#/verify/:uid` read-only verification URLs.
- **PWA Offline Shell:** Installable web app via `vite-plugin-pwa` Workbox precaching of the app shell, Orange Book, and translations.
- **50k-User Scale Backend Blueprint (`infra/`):** Supabase Postgres schema with RLS & indexes, stateless Node API with Zod validation, Upstash Redis rate limiting (`429` + `Retry-After`) & 10-min taluka weather cache, Cloudflare Turnstile check, Prometheus/Grafana alerts, and `k6` load test suite.

---

## System Architecture

```mermaid
flowchart TD
  User["Nursery Operator / Farmer (Android 3G/4G PWA)"] --> CF["Cloudflare WAF & Turnstile"]
  CF --> GHP["GitHub Pages CDN (Static React/Vite + Orange Book)"]
  CF --> API["Stateless Node API (infra/api/server.mjs)"]
  User -->|"Browser Quality Gate + HSV Screening"| LocalQ["Offline Indexed/localStorage Queue"]
  LocalQ -->|"Idempotent Sync (UUID)"| API
  API -->|"Cache + Rate Limit + Queue"| Redis["Upstash Redis"]
  API -->|"RLS + Connection Pool"| PG["Managed Postgres (Supabase)"]
  API -->|"Direct Presigned PUT (200-400KB JPEG)"| R2["Object Storage (R2 / Supabase Storage)"]
  API -->|"Shared 10-min Taluka Poller"| Meteo["Open-Meteo Weather API"]
  Worker["Async Inference Worker + Realtime"] --> PG
```

---

## Repository Structure

```text
Santra_scan/
├── .github/workflows/deploy.yml         # Single CI/CD workflow (lint -> test -> build -> GitHub Pages)
├── docs/RUNBOOK.md                      # Incident runbook & daily backup/restore drill
├── infra/
│   ├── api/server.mjs                   # Stateless API (Zod, Redis rate limit, weather cache, /health, /metrics)
│   ├── load-tests/k6-santrascan.js      # k6 scripts (5k, 20k, 50k VUs, spike, 30m soak)
│   ├── monitoring/alerts.yml            # Alert rules (error rate > 2%, backlog > 5m, DB CPU > 80%)
│   └── supabase/migrations/001_init_schema.sql
├── frontend/
│   ├── public/                          # PWA icons, og-image.png (1200x630), robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/                  # Navbar, BottomNav, CameraCapture, VoiceReader, Modal, etc.
│   │   ├── context/                     # AuthContext, LanguageContext, RealtimeContext, ThemeContext
│   │   ├── data/                        # orangeBookData.js (lazy-loaded), treeAnatomyData.js
│   │   ├── i18n/                        # en.json, hi.json, mr.json
│   │   ├── lib/                         # visionEngine.js, scanQueue.js, pdfReport.js, demoStore.js
│   │   ├── pages/                       # Dashboard, ScanPage, OrangeBookPage, PassportPage, PrivacyPolicyPage, etc.
│   │   └── tests/                       # Vitest suite (i18n parity, visionEngine, demoStore, pdfReport)
│   ├── eslint.config.js
│   ├── package.json
│   └── vite.config.js                   # base: '/Santra_scan/', VitePWA config
└── README.md
```

---

## Honest Limitations (Current Static Deployment vs Production Backend)

| Capability        | GitHub Pages Static Mode (Default)                                                           | Backend-Connected Mode (`VITE_API_URL` set)                                                 |
| :---------------- | :------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| Hosting           | Static CDN (`github-pages`)                                                                  | Static frontend + `infra/api/server.mjs` + Supabase                                         |
| Auth              | Browser `localStorage` demo sessions                                                         | Supabase Auth + Postgres RLS (`VITE_ENABLE_DEMO_AUTH=false` hides quick demo logins)        |
| AI Screening      | On-device photo quality gate + **HSV color heuristic** screening (labelled as screening aid) | Async worker / trained TensorFlow.js or ONNX / server CNN model required (not included yet) |
| Data Persistence  | Browser `localStorage` + offline sync queue                                                  | Managed Postgres (`scans`, `expert_reviews`, `plant_passports`, `survival_logs`)            |
| Weather Telemetry | Regional baseline + client Open-Meteo fallback                                               | Shared server-side 10-minute taluka cache via `GET /api/v1/weather`                         |

---

## Local Development

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Run quality checks before committing:

```bash
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
node --check infra/api/server.mjs
```

---

## Deployment Instructions

### 1. Frontend (GitHub Pages via GitHub Actions)

1. In GitHub Repository **Settings -> Pages**, set **Source** to **GitHub Actions**.
2. In GitHub Repository **Settings -> Environments -> `github-pages`**, ensure branch `main` is allowed to deploy.
3. Push to `main` (or trigger **Actions -> Deploy SantraScan to GitHub Pages -> Run workflow**).

### 2. Backend & Scale Services (Optional Production Activation)

1. **Postgres (Supabase / Neon):** Apply `infra/supabase/migrations/001_init_schema.sql` and enable daily encrypted backups + Point-in-Time Recovery.
2. **Redis (Upstash):** Provision a serverless Redis database for distributed `429` rate limiting and taluka weather caching.
3. **API (`infra/api/server.mjs`):** Copy `infra/api/.env.example`, set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `CLOUDFLARE_TURNSTILE_SECRET`, then run `npm start` on Fly.io / Cloud Run / VPS behind Cloudflare WAF.
4. **Frontend Env:** Build the frontend with `VITE_API_URL=https://api.your-domain.com` and `VITE_ENABLE_DEMO_AUTH=false` to switch out of browser demo mode.

---

## Monthly Cost Estimate (Managed Cloud)

| Concurrency Tier            | Static CDN + Cloudflare               | Postgres (Supabase)                          | Redis (Upstash) | Stateless API / Workers                          | Object Storage (R2/S3) | Est. Monthly Total      |
| :-------------------------- | :------------------------------------ | :------------------------------------------- | :-------------- | :----------------------------------------------- | :--------------------- | :---------------------- |
| **1,000 concurrent users**  | \$0 (GitHub Pages + Cloudflare Free)  | \$0–\$25 (Free/Pro)                          | \$0–\$10        | \$5–\$15 (1–2 containers)                        | \$0–\$2                | **~\$5 – \$52/mo**      |
| **10,000 concurrent users** | \$20 (Cloudflare Pro + Turnstile)     | \$25–\$75 (Pro + Pooler)                     | \$20–\$40       | \$40–\$90 (autoscaled)                           | \$5–\$15               | **~\$110 – \$240/mo**   |
| **50,000 concurrent users** | \$200 (Cloudflare Business / Workers) | \$150–\$400 (High CPU + Read Replica + PITR) | \$80–\$180      | \$180–\$350 (multi-instance + inference workers) | \$25–\$60              | **~\$635 – \$1,190/mo** |

_Note: Keeping routine photo quality checks and lightweight screening on-device dramatically lowers inference worker GPU/CPU spend._

---

## Operations Runbook Summary

If the site slows down or throws errors, check `GET /health`, `GET /ready`, and `GET /metrics`, inspect circuit-breaker logs (`circuit_opened`), verify Upstash Redis and Supabase PgBouncer pool health, and follow [docs/RUNBOOK.md](docs/RUNBOOK.md) for instant GitHub Actions rollback and monthly Postgres restore drills.
