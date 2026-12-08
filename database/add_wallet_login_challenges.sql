-- Single-use challenges for signed wallet login (POST /api/merchants/login/challenge).
-- A challenge is claimed (used_at set) on the first login attempt, whether or not the signature is valid.
CREATE TABLE IF NOT EXISTS wallet_login_challenges (
  nonce          TEXT PRIMARY KEY,
  wallet_address TEXT NOT NULL,
  expires_at     TIMESTAMPTZ NOT NULL,
  used_at        TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_login_challenges_wallet
  ON wallet_login_challenges (wallet_address, expires_at);
