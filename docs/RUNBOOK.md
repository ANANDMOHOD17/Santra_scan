# SantraScan Production Operations Runbook

## 1. Site Is Slow or Unreachable
1. Check `https://anandmohod17.github.io/Santra_scan/` directly (static CDN / GitHub Pages). If GitHub Pages returns 5xx, check GitHub Status (`https://www.githubstatus.com/`).
2. Inspect API health endpoints:
   - `GET /health` -> confirms process uptime.
   - `GET /ready` -> verifies Upstash Redis PING and Supabase environment connectivity.
   - `GET /metrics` -> inspect `error_rate`, `p95_ms`, `rate_limited_total`, `scans_queued`.
3. Look for circuit breaker trips in structured logs (`"event":"circuit_opened"`). The breaker automatically opens for 30s if Open-Meteo or Supabase fails 5 consecutive requests, serving fallback cached weather while keeping the UI responsive.

## 2. High Error Rate (`> 2%`)
- Check Sentry / JSON error logs for upstream 5xx or Zod schema rejections (`400`).
- Verify Cloudflare WAF rate limiting and Turnstile tokens are not blocking legitimate mobile carriers (adjust IP rate limits in `infra/api/server.mjs` if nursery Wi-Fi NATs share an IP).
- Roll back recent frontend deploy immediately using GitHub Actions: revert the bad commit on `main` (`git revert <sha> && git push origin main`) or re-run the previous green `Deploy SantraScan to GitHub Pages` workflow.

## 3. Inference Queue Backlog (`> 5 min`)
- Prefer client-side in-browser TF.js / HSV visual screening (`frontend/src/lib/visionEngine.js`) so routine sapling checks never enter the server queue.
- Scale stateless worker replicas consuming queued scan jobs from Upstash Redis.
- Offline nursery tablets safely store un-synced scans in `santrascan_offline_sync_queue_v1` with idempotent UUIDs (`client_submission_id`) so zero submissions are lost.

## 4. Database CPU `> 80%`
- Confirm composite indexes from `infra/supabase/migrations/001_init_schema.sql` exist (`idx_scans_operator_created`, `idx_scans_status_verdict`).
- Ensure Supabase PgBouncer connection pooling (transaction mode, port `6543`) is configured for all stateless workers.
- Confirm public QR lookups (`#/verify/:uid`) hit Redis / CDN `ETag` cache (`Cache-Control: public, max-age=120, stale-while-revalidate=600`) rather than Postgres directly.

## 5. Daily Backup & Monthly Restore Drill
1. Enable Supabase automated daily encrypted backups + Point-in-Time Recovery (PITR).
2. Monthly verification drill:
   - Restore latest snapshot into a staging Postgres instance.
   - Run `SELECT count(*) FROM public.scans;` and spot-check `public.public_passport_verify`.
   - Verify 90-day raw photo expiry cleanup does not drop linked `expert_reviews`.
