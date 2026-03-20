-- ── Reports table ─────────────────────────────────────────────────────────────
-- Stores one row per compliance report request.
-- Status lifecycle: generating → ready | failed
--
-- user_id is nullable — guest/Paddle purchases have no auth session.
-- customer_email identifies guest reports so they can be shown to the
-- matching authenticated user in the dashboard.

CREATE TABLE IF NOT EXISTS reports (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_email TEXT,
  edrpou         TEXT        NOT NULL,
  company_name   TEXT,
  language       TEXT        NOT NULL DEFAULT 'en',
  status         TEXT        NOT NULL DEFAULT 'generating'
                             CHECK (status IN ('generating', 'ready', 'failed')),
  risk_score     INTEGER     CHECK (risk_score BETWEEN 0 AND 100),
  risk_level     TEXT        CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  pdf_url        TEXT,
  completed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS reports_user_id_idx
  ON reports (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS reports_customer_email_idx
  ON reports (customer_email, created_at DESC);

-- ── Row-Level Security ─────────────────────────────────────────────────────────

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Users can read:
--   a) reports they own (user_id = their UUID), OR
--   b) guest reports whose customer_email matches their account email
CREATE POLICY "reports_select_own"
  ON reports FOR SELECT
  USING (
    auth.uid() = user_id
    OR (user_id IS NULL AND customer_email = auth.email())
  );

-- Users can insert reports they own (generate route uses session client).
-- Service role (admin client) bypasses RLS entirely — guest inserts go through there.
CREATE POLICY "reports_insert_own"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Only service role can update (status transitions happen in generateReport
-- via admin client which bypasses RLS automatically).
CREATE POLICY "reports_update_service_role"
  ON reports FOR UPDATE
  USING (auth.role() = 'service_role');

-- ── Profiles table additions ───────────────────────────────────────────────────
-- Add reports_remaining column if it doesn't already exist.

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS reports_remaining INTEGER NOT NULL DEFAULT 0;
