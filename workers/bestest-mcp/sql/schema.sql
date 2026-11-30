-- MCP connector call log (2026-11-30). Lives in the same D1 database as the feed Worker's `hits` table.
-- Apply: npx wrangler d1 execute bestest-feed-log --remote --file=sql/schema.sql
CREATE TABLE IF NOT EXISTS mcp_calls (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      TEXT NOT NULL,      -- ISO time, UTC
  rpc     TEXT,               -- JSON-RPC method: initialize | tools/list | tools/call | ...
  tool    TEXT,               -- tool name on tools/call
  args    TEXT,               -- tool arguments as JSON, truncated to 500 chars (zip, model, price; no personal data asked for)
  client  TEXT,               -- clientInfo name/version from initialize (e.g. claude-ai, openai-mcp)
  status  INTEGER,
  ua      TEXT,
  country TEXT,
  asn     INTEGER,
  as_org  TEXT                -- network owner (no IPs stored)
);
CREATE INDEX IF NOT EXISTS mcp_calls_ts ON mcp_calls (ts);
