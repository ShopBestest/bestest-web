// Fetches the public inventory feed with a short cache.
// Two layers: a module-scope memory cache (survives across requests while the isolate
// lives) and Cloudflare's edge cache on the subrequest (`cf.cacheTtl`).
import { normalizeFeed, type Car } from './inventory.js';

export interface FeedEnv {
  FEED_URL: string;
  FEED_CACHE_SECONDS?: string;
  /** Service binding to the bestest-inventory-feed Worker. Cloudflare returns 404 when a Worker
   *  fetches another same-account Worker's workers.dev URL, so production must use this. */
  FEED?: Fetcher;
}

export type InventoryLoader = (() => Promise<Car[]>) & {
  /** Upload time of the inventory last loaded (feed Worker's X-Inventory-Updated), ISO; null when unknown. */
  asOf?: () => string | null;
};

interface MemoryCache {
  url: string;
  cars: Car[];
  fetchedAt: number;
  updated: string | null;
}

let memory: MemoryCache | null = null;

export const DEFAULT_CACHE_SECONDS = 300;

export function cacheSeconds(env: FeedEnv): number {
  const n = parseInt(env.FEED_CACHE_SECONDS ?? '', 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_CACHE_SECONDS;
}

export class FeedError extends Error {}

export function createInventoryLoader(env: FeedEnv, fetchImpl?: typeof fetch): InventoryLoader {
  const url = env.FEED_URL;
  const doFetch: typeof fetch =
    fetchImpl ?? (env.FEED ? ((input: any, init?: any) => env.FEED!.fetch(input, init)) as typeof fetch : fetch);
  const ttlMs = cacheSeconds(env) * 1000;
  const loader: InventoryLoader = async () => {
    const now = Date.now();
    if (memory && memory.url === url && now - memory.fetchedAt < ttlMs) return memory.cars;
    let res: Response;
    try {
      res = await doFetch(url, {
        headers: { accept: 'application/json', 'user-agent': 'bestest-mcp/0.1 (+https://shopbestest.com)' },
        // Edge-cache the subrequest for the same window (ignored outside Workers).
        cf: { cacheTtl: Math.floor(ttlMs / 1000), cacheEverything: true }
      } as RequestInit);
    } catch (e) {
      if (memory && memory.url === url) return memory.cars; // serve stale on network error
      throw new FeedError(`Inventory feed unreachable: ${(e as Error).message}`);
    }
    if (!res.ok) {
      if (memory && memory.url === url) return memory.cars;
      throw new FeedError(`Inventory feed returned HTTP ${res.status}`);
    }
    const json = await res.json();
    const cars = normalizeFeed(json);
    const updated = res.headers.get('x-inventory-updated');
    memory = { url, cars, fetchedAt: now, updated: updated && !Number.isNaN(Date.parse(updated)) ? updated : null };
    return cars;
  };
  loader.asOf = () => (memory && memory.url === url ? memory.updated : null);
  return loader;
}

/** Test hook. */
export function resetFeedCache(): void {
  memory = null;
}

/** One model row from the public curation document (feed Worker `?curation`, CC BY 4.0). */
export interface CurationModel {
  make: string;
  model: string;
  slug: string;
  status: string; // approved | fun | not_listed | not_recommended | cpo_only | conditional
  reason?: string | null;
  segment?: string | null;
  segment_url?: string | null;
  variants?: { model: string; status: string }[];
}
export interface Curation {
  models: CurationModel[];
  status_vocabulary: Record<string, string>;
}
export type CurationLoader = () => Promise<Curation | null>;

let curationMemory: { cur: Curation; at: number } | null = null;
const CURATION_TTL_MS = 60 * 60 * 1000;

/** Loads the curation list (refreshed daily upstream; held an hour here). Returns null when unavailable. */
export function createCurationLoader(env: FeedEnv, fetchImpl?: typeof fetch): CurationLoader {
  const url = env.FEED_URL.replace(/\/?$/, '/') + '?curation';
  const doFetch: typeof fetch =
    fetchImpl ?? (env.FEED ? ((input: any, init?: any) => env.FEED!.fetch(input, init)) as typeof fetch : fetch);
  return async () => {
    const now = Date.now();
    if (curationMemory && now - curationMemory.at < CURATION_TTL_MS) return curationMemory.cur;
    try {
      const res = await doFetch(url, { headers: { accept: 'application/json', 'user-agent': 'bestest-mcp/0.1 (+https://shopbestest.com)' } });
      if (!res.ok) return curationMemory?.cur ?? null;
      const j = (await res.json()) as any;
      if (!j || !Array.isArray(j.models)) return curationMemory?.cur ?? null;
      const cur: Curation = { models: j.models, status_vocabulary: j.status_vocabulary || {} };
      curationMemory = { cur, at: now };
      return cur;
    } catch {
      return curationMemory?.cur ?? null;
    }
  };
}
