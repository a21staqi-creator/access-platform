CREATE TABLE IF NOT EXISTS limoovpn_orders (
  id TEXT PRIMARY KEY,
  public_id TEXT NOT NULL UNIQUE,
  plan_id TEXT NOT NULL,
  plan_gb INTEGER NOT NULL,
  amount_toman INTEGER NOT NULL,
  full_name TEXT NOT NULL,
  telegram_username TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  customer_token_hash TEXT NOT NULL,
  admin_token_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'awaiting_receipt'
    CHECK (status IN ('awaiting_receipt','awaiting_review','rejected','approved','completed')),
  receipt_file_id TEXT,
  delivery_started_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_limoovpn_orders_created ON limoovpn_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_limoovpn_orders_status ON limoovpn_orders(status);
