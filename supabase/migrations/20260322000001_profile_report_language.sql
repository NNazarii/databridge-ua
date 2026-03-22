-- ── Separate report language from interface language ───────────────────────
-- profiles.default_language  = UI / interface language (drives the locale cookie)
-- profiles.default_report_language = PDF report output language

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS default_report_language TEXT NOT NULL DEFAULT 'en'
    CHECK (default_report_language IN ('en', 'uk', 'de', 'pl'));

-- Back-fill existing rows: copy current default_language into the new column
-- so existing users' PDF preference is preserved.
UPDATE profiles
  SET default_report_language = default_language
  WHERE default_report_language = 'en'
    AND default_language IS NOT NULL
    AND default_language IN ('en', 'uk', 'de', 'pl');
