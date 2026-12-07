-- ACCESS infrastructure foundation (D1)
-- Nodes and provider inventory are observed facts, never inferred from catalog membership.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS infra_nodes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT '',
  hostname TEXT NOT NULL DEFAULT '',
  os_name TEXT NOT NULL DEFAULT '',
  agent_version TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','online','degraded','offline','disabled')),
  last_seen_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS infra_node_credentials (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL UNIQUE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_used_at TEXT,
  revoked_at TEXT,
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS infra_engine_inventory (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  engine_id TEXT NOT NULL CHECK (engine_id IN ('xray','sing-box','openvpn','wireguard','shadowsocks','hysteria2','tuic','ipsec','openconnect')),
  implementation TEXT NOT NULL DEFAULT '',
  version TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL CHECK (state IN ('detected','running','stopped','error','unknown')),
  capabilities_json TEXT NOT NULL DEFAULT '[]',
  observed_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(node_id, engine_id),
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS infra_node_metrics (
  id TEXT PRIMARY KEY,
  node_id TEXT NOT NULL,
  cpu_percent REAL,
  memory_used_bytes INTEGER,
  memory_total_bytes INTEGER,
  disk_used_bytes INTEGER,
  disk_total_bytes INTEGER,
  uptime_seconds INTEGER,
  observed_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS infra_audit_events (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  node_id TEXT,
  action TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (node_id) REFERENCES infra_nodes(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_infra_nodes_status ON infra_nodes(status);
CREATE INDEX IF NOT EXISTS idx_infra_engine_node ON infra_engine_inventory(node_id);
CREATE INDEX IF NOT EXISTS idx_infra_metrics_node_time ON infra_node_metrics(node_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_infra_audit_time ON infra_audit_events(created_at);
