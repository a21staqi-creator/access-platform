PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS vpn_services (
  id TEXT PRIMARY KEY,
  created_by TEXT NOT NULL,
  node_id TEXT NOT NULL,
  engine_id TEXT NOT NULL CHECK (engine_id = 'xray'),
  protocol TEXT NOT NULL CHECK (protocol = 'vless'),
  inbound_tag TEXT NOT NULL,
  provider_email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  traffic_limit_bytes INTEGER NOT NULL CHECK (traffic_limit_bytes BETWEEN 1 AND 10995116277760),
  validity_days INTEGER NOT NULL CHECK (validity_days BETWEEN 1 AND 3650),
  device_limit INTEGER NOT NULL CHECK (device_limit BETWEEN 1 AND 20),
  expires_at TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'queued' CHECK (state IN ('queued','provisioning','active','suspending','suspended','revoking','revoked','expired','failed')),
  usage_status TEXT NOT NULL DEFAULT 'unsupported' CHECK (usage_status IN ('unsupported','available','degraded')),
  usage_total_bytes INTEGER NOT NULL DEFAULT 0,
  usage_uplink_bytes INTEGER NOT NULL DEFAULT 0,
  usage_downlink_bytes INTEGER NOT NULL DEFAULT 0,
  usage_last_raw_uplink INTEGER,
  usage_last_raw_downlink INTEGER,
  last_usage_at TEXT,
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE RESTRICT,
  UNIQUE(created_by, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_vpn_services_node_state ON vpn_services(node_id, state);
CREATE INDEX IF NOT EXISTS idx_vpn_services_expiry ON vpn_services(state, expires_at);

CREATE TABLE IF NOT EXISTS provider_jobs (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('provision','suspend','resume','revoke','usage')),
  payload_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','leased','succeeded','failed')),
  lease_token_hash TEXT,
  lease_expires_at TEXT,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 10),
  idempotency_key TEXT NOT NULL,
  last_error_code TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE RESTRICT,
  FOREIGN KEY (service_id) REFERENCES vpn_services(id) ON DELETE CASCADE,
  UNIQUE(node_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_provider_jobs_queue ON provider_jobs(node_id, status, created_at);
CREATE INDEX IF NOT EXISTS idx_provider_jobs_service ON provider_jobs(service_id, created_at);
