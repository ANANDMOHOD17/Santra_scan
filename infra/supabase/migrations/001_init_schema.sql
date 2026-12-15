-- SantraScan Production Schema for Managed Postgres (Supabase / Neon)
-- Supports Row-Level Security (RLS), idempotent offline scan sync, read-only public verification,
-- taluka-level weather cache, and 90-day raw photo retention.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. User profiles mapped to Supabase Auth (roles: operator, reviewer, officer, admin)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('operator', 'reviewer', 'officer', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'mr' CHECK (preferred_language IN ('mr', 'hi', 'en')),
  nursery_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Registered nurseries (Vidarbha districts)
CREATE TABLE IF NOT EXISTS public.nurseries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  taluka TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT 'Nagpur',
  registration_no TEXT UNIQUE,
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Sapling batches
CREATE TABLE IF NOT EXISTS public.batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nursery_id UUID REFERENCES public.nurseries(id) ON DELETE CASCADE,
  batch_code TEXT NOT NULL,
  variety TEXT NOT NULL,
  rootstock TEXT NOT NULL,
  sowing_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (nursery_id, batch_code)
);

-- 4. Scans (idempotent via client_submission_id; queued -> screened -> reviewed)
CREATE TABLE IF NOT EXISTS public.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_submission_id UUID NOT NULL UNIQUE,
  operator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  nursery_id UUID REFERENCES public.nurseries(id) ON DELETE SET NULL,
  batch_id UUID REFERENCES public.batches(id) ON DELETE SET NULL,
  plant_uid TEXT NOT NULL,
  scan_mode TEXT NOT NULL CHECK (scan_mode IN ('sapling', 'mature_tree')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  verdict TEXT CHECK (verdict IN ('Suitable', 'Questionable', 'Reject')),
  confidence NUMERIC(4,3) CHECK (confidence >= 0 AND confidence <= 1),
  quality_score SMALLINT CHECK (quality_score BETWEEN 0 AND 100),
  leaf_health_score SMALLINT CHECK (leaf_health_score BETWEEN 0 AND 100),
  growth_score SMALLINT CHECK (growth_score BETWEEN 0 AND 100),
  disease_category TEXT,
  analysis_method TEXT NOT NULL DEFAULT 'hsv_heuristic',
  location_consent BOOLEAN NOT NULL DEFAULT FALSE,
  taluka_tag TEXT,
  raw_expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '90 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Direct-upload S3 / R2 / Supabase Storage photo keys (EXIF stripped client-side)
CREATE TABLE IF NOT EXISTS public.scan_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL REFERENCES public.scans(id) ON DELETE CASCADE,
  angle TEXT NOT NULL CHECK (angle IN ('whole', 'leaf', 'graft', 'shoot')),
  storage_key TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 2097152),
  blur_laplacian NUMERIC(8,2),
  brightness_mean NUMERIC(6,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Horticultural expert review queue decisions
CREATE TABLE IF NOT EXISTS public.expert_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id UUID NOT NULL UNIQUE REFERENCES public.scans(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  decision TEXT NOT NULL CHECK (decision IN ('Suitable', 'Questionable', 'Reject', 'Lab_PCR')),
  confirmed_diagnosis TEXT,
  notes TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. QR Plant Passports
CREATE TABLE IF NOT EXISTS public.plant_passports (
  passport_uid TEXT PRIMARY KEY,
  scan_id UUID NOT NULL UNIQUE REFERENCES public.scans(id) ON DELETE CASCADE,
  verification_hash TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE
);

-- 8. Farmer field survival logs
CREATE TABLE IF NOT EXISTS public.survival_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  passport_uid TEXT NOT NULL REFERENCES public.plant_passports(passport_uid) ON DELETE CASCADE,
  farmer_name TEXT NOT NULL,
  farmer_phone_hash TEXT, -- store salted hash or private column never exposed in public view
  status TEXT NOT NULL CHECK (status IN ('Alive', 'Weak', 'Died')),
  days_since_planting INTEGER CHECK (days_since_planting >= 0),
  orchard_location TEXT,
  notes TEXT,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Shared Taluka Weather Cache (updated server-side every 10-15 min)
CREATE TABLE IF NOT EXISTS public.weather_cache (
  taluka_slug TEXT PRIMARY KEY,
  temperature_c NUMERIC(4,1) NOT NULL,
  humidity_pct SMALLINT NOT NULL,
  wind_kmh NUMERIC(5,1) NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('Low', 'Moderate', 'High')),
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Performance indexes for 50k concurrent reads & review triage
CREATE INDEX IF NOT EXISTS idx_scans_operator_created ON public.scans(operator_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scans_status_verdict ON public.scans(status, verdict, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scans_plant_uid ON public.scans(plant_uid);
CREATE INDEX IF NOT EXISTS idx_scans_raw_expiry ON public.scans(raw_expires_at) WHERE status = 'completed';
CREATE INDEX IF NOT EXISTS idx_survival_passport ON public.survival_logs(passport_uid, logged_at DESC);

-- Read-only public view for #/verify/:uid (strictly excludes PII such as farmer phone)
CREATE OR REPLACE VIEW public.public_passport_verify AS
SELECT
  p.passport_uid,
  p.verification_hash,
  p.issued_at,
  p.is_revoked,
  s.plant_uid,
  s.verdict,
  s.quality_score,
  s.scan_mode,
  b.batch_code,
  b.variety,
  b.rootstock,
  n.name AS nursery_name,
  n.taluka AS nursery_taluka
FROM public.plant_passports p
JOIN public.scans s ON s.id = p.scan_id
LEFT JOIN public.batches b ON b.id = s.batch_id
LEFT JOIN public.nurseries n ON n.id = s.nursery_id;

GRANT SELECT ON public.public_passport_verify TO anon, authenticated;

-- Enable Row-Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plant_passports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survival_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Operators manage own scans; reviewers/admins read all"
  ON public.scans FOR SELECT
  USING (
    auth.uid() = operator_id
    OR EXISTS (
      SELECT 1 FROM public.profiles pr
      WHERE pr.id = auth.uid() AND pr.role IN ('reviewer', 'officer', 'admin')
    )
  );

CREATE POLICY "Operators insert own scans"
  ON public.scans FOR INSERT
  WITH CHECK (auth.uid() = operator_id);

CREATE POLICY "Reviewers insert expert determinations"
  ON public.expert_reviews FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles pr
      WHERE pr.id = auth.uid() AND pr.role IN ('reviewer', 'admin')
    )
  );

-- Retention & Backup note:
-- Schedule daily pg_cron job to purge expired raw scan_images older than 90 days unless flagged in expert_reviews,
-- and enable Supabase PITR / daily pg_dump backups with monthly tested restore drills (see docs/RUNBOOK.md).
