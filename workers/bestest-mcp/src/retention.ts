// Log retention (2026-11-30, Jason: 12 months; stated in shopbestest.com/privacy).
// Runs daily from the cron trigger in wrangler.toml. Covers the connector's call log and the inventory
// feed Worker's fetch log, which share the bestest-feed-log D1 database.

export const RETENTION_MONTHS = 12;

/** ISO cutoff (UTC) before which rows are deleted. ts columns hold ISO strings, so text comparison works. */
export function retentionCutoff(now: Date, months = RETENTION_MONTHS): string {
  const d = new Date(now.getTime());
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString();
}

export const RETENTION_TABLES = ['mcp_calls', 'hits'] as const;

export async function pruneLogs(db: D1Database, now = new Date()): Promise<Record<string, number>> {
  const cutoff = retentionCutoff(now);
  const results = await db.batch(RETENTION_TABLES.map((t) => db.prepare(`DELETE FROM ${t} WHERE ts < ?`).bind(cutoff)));
  const out: Record<string, number> = {};
  RETENTION_TABLES.forEach((t, i) => (out[t] = results[i]?.meta?.changes ?? 0));
  console.log(JSON.stringify({ job: 'log-retention', cutoff, deleted: out }));
  return out;
}
