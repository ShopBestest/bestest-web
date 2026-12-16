// Connector 1.1: new search filters, closest matches, as-of time, compare, alternatives, criteria.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import fixture from './fixture.json';
import { createHandler, type Env } from '../src/app.js';
import { normalizeFeed } from '../src/inventory.js';
import { inventoryAsOf } from '../src/mcp.js';
import type { Curation } from '../src/feed.js';

const curation: Curation = {
  status_vocabulary: {},
  models: [
    { make: 'Toyota', model: 'RAV4', slug: 'toyota-rav4', status: 'approved', segment: 'Compact SUV', inventory: { price_median: 29000 } },
    { make: 'Honda', model: 'CR-V', slug: 'honda-cr-v', status: 'approved', segment: 'Compact SUV', inventory: { price_median: 28000 } },
    { make: 'Hyundai', model: 'Ioniq 5', slug: 'hyundai-ioniq-5', status: 'approved', segment: 'Compact SUV', inventory: { price_median: 33000 } },
    { make: 'Toyota', model: 'RAV4 Prime', slug: 'toyota-rav4-prime', status: 'fun', segment: 'Compact SUV' },
    {
      make: 'Nissan',
      model: 'Rogue',
      slug: 'nissan-rogue',
      status: 'not_recommended',
      segment: 'Compact SUV',
      reason: 'CVT repair bills run well above the class.',
      inventory: { price_median: 27000 }
    }
  ] as any
};

const env: Env = { FEED_URL: 'https://feed.test/', SITE_URL: 'https://shopbestest.com', FEED_CACHE_SECONDS: '300' };
const loadInventory = Object.assign(async () => normalizeFeed(fixture), { asOf: () => '2026-12-03T13:25:00Z' });
const handler = createHandler({ loadInventory, loadCuration: async () => curation });
const workerFetch: typeof fetch = (input, init) => handler(new Request(input as RequestInfo, init), env);

type ToolResult = { content: { type: string; text?: string }[]; structuredContent?: any; isError?: boolean };
let client: Client;
const call = async (name: string, args: Record<string, unknown> = {}) =>
  (await client.callTool({ name, arguments: args })) as ToolResult;
const text = (r: ToolResult) => r.content.map((c) => c.text ?? '').join('\n');

beforeAll(async () => {
  client = new Client({ name: 'test-client', version: '0.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL('https://mcp.test/mcp'), { fetch: workerFetch }));
});
afterAll(async () => {
  await client.close();
});

describe('inventory as-of time', () => {
  it('formats the upload time in Pacific time', () => {
    expect(inventoryAsOf('2026-12-03T13:25:00Z', []).text).toBe(
      'Inventory as of Dec 3, 2026, 5:25 am PT. Listings refresh each morning from dealer inventory feeds.'
    );
  });
  it('gives no date without an upload time', () => {
    const r = inventoryAsOf(null, normalizeFeed(fixture));
    expect(r.text).toBe('Listings refresh each morning from dealer inventory feeds.');
    expect(r.iso).toBeNull();
  });
  it('rides on every tool', async () => {
    for (const [name, args] of [
      ['search_cars', {}],
      ['get_car', { id: '1001' }],
      ['list_segments', {}],
      ['get_bestest_criteria', {}],
      ['compare_cars', { cars: ['1001', '1003'] }],
      ['find_alternatives', { segment: 'Compact SUV' }]
    ] as const) {
      const r = await call(name, args);
      expect(text(r), name).toContain('Inventory as of Dec 3, 2026, 5:25 am PT.');
      expect(r.structuredContent.inventory_as_of, name).toBe('2026-12-03T13:25:00.000Z');
    }
  });
});

describe('search_cars 1.1 filters', () => {
  it('filters by color, body, trim, certified and price floor', async () => {
    const white = await call('search_cars', { color: 'white' });
    expect(white.structuredContent.cars.map((c: any) => c.id).sort()).toEqual(['1001', '1004']);
    expect(white.structuredContent.cars.find((c: any) => c.id === '1001').paint_name).toBe('Super White');
    const sedans = await call('search_cars', { body: 'sedan' });
    expect(sedans.structuredContent.cars.map((c: any) => c.id).sort()).toEqual(['1004', '1009']);
    expect((await call('search_cars', { trim: 'EX-L' })).structuredContent.cars.map((c: any) => c.id)).toEqual(['1003']);
    expect((await call('search_cars', { certified: true })).structuredContent.cars.map((c: any) => c.id)).toEqual(['1006']);
    const floor = await call('search_cars', { min_price: 39000 });
    expect(floor.structuredContent.cars.every((c: any) => c.price >= 39000)).toBe(true);
  });
  it('rejects an unknown body style', async () => {
    const r = await call('search_cars', { body: 'spaceship' });
    expect(r.isError).toBe(true);
    expect(text(r)).toContain('Valid body styles');
  });
  it('filters on EPA range and leaves out cars with no figure', async () => {
    const r = await call('search_cars', { min_ev_range: 300 });
    expect(r.structuredContent.cars.map((c: any) => c.id).sort()).toEqual(['1004', '1010']);
    expect(text(r)).toContain('EPA 358 mi range');
    const phev = await call('get_car', { id: '1006' });
    expect(text(phev)).toContain('EPA 42 mi electric range (EPA estimate for this version)');
  });
  it('lists closest matches with what each misses by when nothing fits', async () => {
    const r = await call('search_cars', { segment: 'Compact SUV', max_price: 26000 });
    expect(r.structuredContent.total).toBe(0);
    const close = r.structuredContent.closest_matches;
    expect(close.length).toBeGreaterThan(0);
    expect(close[0].car.id).toBe('1003');
    expect(close[0].misses[0]).toBe('$800 over the $26,000 price cap');
    expect(text(r)).toContain('Closest matches');
  });
  it('gives no closest matches after a not-recommended verdict', async () => {
    const r = await call('search_cars', { make: 'Nissan', model: 'Rogue' });
    expect(text(r)).toMatch(/does not recommend/i);
    expect(r.structuredContent.closest_matches).toBeUndefined();
  });
});

describe('compare_cars', () => {
  it('works out the differences', async () => {
    const r = await call('compare_cars', { cars: ['2022-toyota-rav4-xle-1001', '1003', '1006'], zip: '92868' });
    const d = r.structuredContent.differences;
    expect(d.cheapest).toBe('Car 2');
    expect(d.price_gap).toBe(39900 - 26800);
    expect(d.fewest_miles).toBe('Car 3');
    expect(d.certified).toEqual(['Car 3']);
    expect(d.closest).not.toBeNull();
    expect(text(r)).toContain('Differences:');
  });
  it('names listings it cannot find and needs two', async () => {
    const r = await call('compare_cars', { cars: ['1001', 'gone-9999', '1003'] });
    expect(r.structuredContent.unavailable).toEqual(['gone-9999']);
    expect((await call('compare_cars', { cars: ['1001', 'gone-9999'] })).isError).toBe(true);
  });
});

describe('find_alternatives', () => {
  it('applies the rule to a not-recommended model and leads with the verdict', async () => {
    const r = await call('find_alternatives', { make: 'Nissan', model: 'Rogue' });
    const t = text(r);
    expect(t).toMatch(/does not recommend/i);
    expect(r.structuredContent.bestest_verdict.status).toBe('not_recommended');
    const picks = r.structuredContent.picks;
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.length).toBeLessThanOrEqual(3);
    // approved only, never the Fun-status RAV4 Prime; within $2,000 (+$2,000 once) of the $27,000 median
    expect(picks.map((p: any) => p.car.id)).not.toContain('1006');
    for (const p of picks) expect(p.car.price).toBeLessThanOrEqual(31000);
    expect(new Set(picks.map((p: any) => p.car.model)).size).toBeGreaterThanOrEqual(2);
    expect(picks[0].why).toMatch(/^Same segment \(Compact SUV\)/);
    expect(t).toContain('Rule: Same segment');
  });
  it('leaves the subject car out of its own alternatives', async () => {
    const r = await call('find_alternatives', { car: '1001' });
    expect(r.structuredContent.picks.map((p: any) => p.car.id)).not.toContain('1001');
  });
  it('needs a car, model or segment', async () => {
    expect((await call('find_alternatives', {})).isError).toBe(true);
  });
});

describe('get_bestest_criteria', () => {
  it('states what is checked and not checked with live counts', async () => {
    const r = await call('get_bestest_criteria');
    const t = text(r);
    expect(t).toContain('What Bestest checks on every listed car:');
    expect(t).toContain('What Bestest does not check or know:');
    expect(t).toMatch(/Accident or damage history/);
    expect(t).toContain('https://shopbestest.com/methodology');
    expect(r.structuredContent.cars).toBe(10);
  });
});
