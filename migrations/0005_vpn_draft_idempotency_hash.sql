-- Bind each idempotency key to the exact normalized draft payload.
-- Reusing a key with different values must fail instead of silently returning another draft.
ALTER TABLE vpn_service_drafts
  ADD COLUMN request_hash TEXT NOT NULL DEFAULT '';
