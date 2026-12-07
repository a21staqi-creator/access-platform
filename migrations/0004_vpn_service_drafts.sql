CREATE TABLE IF NOT EXISTS vpn_service_drafts (
  id TEXT PRIMARY KEY,
  created_by TEXT NOT NULL,
  name TEXT NOT NULL,
  engine_id TEXT NOT NULL CHECK (engine_id IN ('auto','xray','sing-box','openvpn','wireguard','shadowsocks','hysteria2','tuic','ipsec','openconnect')),
  traffic_limit_gb INTEGER NOT NULL CHECK (traffic_limit_gb BETWEEN 1 AND 10000),
  validity_days INTEGER NOT NULL CHECK (validity_days BETWEEN 1 AND 3650),
  device_limit INTEGER NOT NULL CHECK (device_limit BETWEEN 1 AND 20),
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state = 'draft'),
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  UNIQUE(created_by, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_vpn_drafts_created ON vpn_service_drafts(created_by, created_at);
