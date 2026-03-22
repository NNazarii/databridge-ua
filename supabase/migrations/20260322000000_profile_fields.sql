-- ── Extended profile fields ────────────────────────────────────────────────
-- Adds granular name fields, company, job title, and preferred language
-- to the profiles table used by the Settings page.

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS first_name        TEXT,
  ADD COLUMN IF NOT EXISTS last_name         TEXT,
  ADD COLUMN IF NOT EXISTS company_name      TEXT,
  ADD COLUMN IF NOT EXISTS job_title         TEXT,
  ADD COLUMN IF NOT EXISTS default_language  TEXT NOT NULL DEFAULT 'en'
                           CHECK (default_language IN ('en', 'uk'));
