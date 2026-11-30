import { describe, expect, it } from 'vitest';
import { pruneLogs, retentionCutoff } from '../src/retention.js';

describe('log retention', () => {
  it('cuts off 12 months back', () => {
    expect(retentionCutoff(new Date('2026-11-30T12:00:00.000Z'))).toBe('2025-11-30T12:00:00.000Z');
  });
  it('deletes older rows from both logs and reports counts', async () => {
    const seen: { sql: string; args: unknown[] }[] = [];
    const db = {
      prepare: (sql: string) => ({ bind: (...args: unknown[]) => ({ sql, args }) }),
      batch: async (stmts: { sql: string; args: unknown[] }[]) => {
        seen.push(...stmts);
        return stmts.map((_, i) => ({ meta: { changes: i + 2 } }));
      }
    } as unknown as D1Database;
    const out = await pruneLogs(db, new Date('2026-11-30T12:00:00.000Z'));
    expect(seen.map((s) => s.sql)).toEqual(['DELETE FROM mcp_calls WHERE ts < ?', 'DELETE FROM hits WHERE ts < ?']);
    expect(seen[0].args).toEqual(['2025-11-30T12:00:00.000Z']);
    expect(out).toEqual({ mcp_calls: 2, hits: 3 });
  });
});
