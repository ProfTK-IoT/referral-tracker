-- Referral Tracker D1 Schema
-- Run: wrangler d1 execute referral-db --file=schema.sql

CREATE TABLE IF NOT EXISTS referral_codes (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  destination_url TEXT NOT NULL,
  name TEXT,
  created_at INTEGER DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT,
  clicked_at INTEGER DEFAULT (unixepoch()),
  FOREIGN KEY (code) REFERENCES referral_codes(code)
);

CREATE INDEX IF NOT EXISTS idx_clicks_code ON clicks(code);
