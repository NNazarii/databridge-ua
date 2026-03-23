-- Company data cache table
-- Stores aggregated company data from all data sources with a 24h TTL enforced by the app layer.

CREATE TABLE IF NOT EXISTS companies (
  edrpou       TEXT PRIMARY KEY,
  name         TEXT,
  data_json    JSONB,
  data_sources TEXT[],
  data_quality INTEGER,
  last_updated TIMESTAMPTZ DEFAULT now()
);

-- Index for freshness checks
CREATE INDEX IF NOT EXISTS companies_last_updated_idx ON companies (last_updated);
