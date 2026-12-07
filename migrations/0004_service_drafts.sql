-- Persisted Easy Builder drafts. These are configuration drafts only;
-- they do not provision VPN accounts or change node services.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS vpn_service_drafts (
  id TEXT PRIMARY KEY,
  created_by TEXT NOT NULL,
  name TEXT NOT NULL,
  engine_id TEXT NOT NULL,
  traffic_limit_gb INTEGER NOT NULL CHECK (traffic_limit_gb BETWEEN 1 AND 10000),
  validity_days INTEGER NOT NULL CHECK (validity_days BETWEEN 1 AND 3650),
  device_limit INTEGER NOT NULL CHECK (device_limit BETWEEN 1 AND 20),
  idempotency_key TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft','approved','cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(created_by, idempotency_key),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vpn_service_drafts_created
  ON vpn_service_drafts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_vpn_service_drafts_owner
  ON vpn_service_drafts(created_by, created_at DESC);
