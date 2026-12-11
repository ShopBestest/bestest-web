// Closest matches for an empty search, and alternatives by Bestest's published rule. Pure: no I/O.
import type { LatLng } from './geo.js';
import {
  DEFAULT_RADIUS_MILES,
  distanceFrom,
  filterCars,
  fold,
  powertrainClass,
  powertrainLabel,
  type Car,
  type CarWithDistance,
  type PowertrainFilter,
  type SearchParams
} from './inventory.js';

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const thousands = (n: number) => Math.round(n).toLocaleString('en-US');

export interface ClosestMatch {
  car: CarWithDistance;
  /** Plain-words list of the filters this car misses and by how much. */
  misses: string[];
  penalty: number;
}

/**
 * Cars that keep what the shopper named (segment, make, model, powertrain, body) and miss only on the
 * adjustable filters (price, miles, year, distance, color, certified, trim, range), ranked by how far off
 * they are. Used when a search finds nothing, so the answer is never a bare "none".
 */
export function closestMatches(cars: Car[], p: SearchParams, n = 3): ClosestMatch[] {
  const keep: SearchParams = { segment: p.segment, make: p.make, model: p.model, powertrain: p.powertrain, body: p.body };
  const pool = filterCars(cars, keep);
  const colors = p.color ? p.color.toLowerCase() : null;
  const radius = p.origin ? p.radius_miles ?? DEFAULT_RADIUS_MILES : null;
  const out: ClosestMatch[] = [];
  for (const car0 of pool) {
    const d = p.origin ? distanceFrom(p.origin, car0) : null;
    const car: CarWithDistance = { ...car0, distance_miles: d };
    const misses: string[] = [];
    let pen = 0;
    if (p.max_price != null && car.price > p.max_price) {
      misses.push(`${money(car.price - p.max_price)} over the ${money(p.max_price)} price cap`);
      pen += ((car.price - p.max_price) / p.max_price) * 4;
    }
    if (p.min_price != null && car.price < p.min_price) {
      misses.push(`${money(p.min_price - car.price)} under the ${money(p.min_price)} floor`);
      pen += ((p.min_price - car.price) / p.min_price) * 2;
    }
    if (p.max_miles != null && car.miles > p.max_miles) {
      misses.push(`${thousands(car.miles - p.max_miles)} miles over the ${thousands(p.max_miles)}-mile cap`);
      pen += ((car.miles - p.max_miles) / Math.max(p.max_miles, 10000)) * 2;
    }
    if (p.min_year != null && car.year < p.min_year) {
      const y = p.min_year - car.year;
      misses.push(`${car.year} model year, ${y} year${y === 1 ? '' : 's'} older than asked`);
      pen += y * 0.5;
    }
    if (radius != null) {
      if (d == null) {
        misses.push('dealer location unknown');
        pen += 1;
      } else if (d > radius) {
        misses.push(`${Math.round(d)} miles away, outside the ${radius}-mile radius`);
        pen += (d - radius) / radius;
      }
    }
    if (colors && filterCars([car0], { color: p.color }).length === 0) {
      misses.push(`${car.paint || car.color || 'color not listed'}, not ${p.color}`);
      pen += 0.6;
    }
    if (p.certified != null && car.certified !== p.certified) {
      misses.push(p.certified ? 'not certified pre-owned' : 'certified pre-owned');
      pen += 0.6;
    }
    if (p.trim && filterCars([car0], { trim: p.trim }).length === 0) {
      misses.push(`${car.trim || 'trim not listed'} trim, not ${p.trim}`);
      pen += 0.5;
    }
    if (p.min_range != null && !(car.evRange != null && car.evRange >= p.min_range)) {
      misses.push(car.evRange == null ? 'no EPA range figure for this car' : `EPA range ${car.evRange} miles, under ${p.min_range}`);
      pen += car.evRange == null ? 1 : ((p.min_range - car.evRange) / p.min_range) * 3;
    }
    if (misses.length && pen <= 3) out.push({ car, misses, penalty: pen });
  }
  out.sort((a, b) => a.penalty - b.penalty || a.car.price - b.car.price || a.car.slug.localeCompare(b.car.slug));
  return out.slice(0, n);
}

// ── Alternatives: the rule the curation list publishes (`alternatives_policy`) and the avoid pages use ──
export const ALTERNATIVES_RULE =
  'Same segment; approved models only, never Just for Fun; price no more than $2,000 above the subject\'s median ' +
  'Bestest listing price (or the car\'s own price); within 15 miles when a location is known; sorted by price ' +
  'against each model\'s own median; at most three, from at least two models. If fewer than three qualify, the ' +
  'price limit widens once by $2,000.';

export const ALT_RADIUS_MILES = 15;

/** Curation model row fields the rule needs. */
export interface AltModel {
  make: string;
  model: string;
  slug: string;
  status: string;
  segment?: string | null;
  inventory?: { price_median?: number | null } | null;
}

export interface AltParams {
  segment: string;
  /** Price the rule measures from: the subject model's median, or the subject car's own price. */
  subject_price: number | null;
  /** The subject car itself, left out of its own alternatives. */
  exclude_id?: string;
  /** Shopper limits on top of the rule. */
  max_price?: number;
  max_miles?: number;
  powertrain?: PowertrainFilter;
  origin?: LatLng | null;
  radius_miles?: number;
  limit?: number;
}

export interface Alternative {
  car: CarWithDistance;
  /** Price minus the model's median Bestest listing price (negative = below). */
  vs_median: number | null;
  median: number | null;
  why: string;
}

export interface AltResult {
  picks: Alternative[];
  widened: boolean;
  cap: number | null;
}

export function modelSlug(make: string, model: string): string {
  return `${make}-${model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

export function findAlternatives(cars: Car[], models: AltModel[], p: AltParams): AltResult {
  const approved = new Map(
    models.filter((m) => m.status === 'approved' && fold(m.segment || '') === fold(p.segment)).map((m) => [m.slug, m])
  );
  const radius = p.origin ? p.radius_miles ?? ALT_RADIUS_MILES : null;
  const limit = Math.max(1, Math.min(3, p.limit ?? 3)); // the rule says at most three
  const pool: Alternative[] = [];
  for (const car of cars) {
    if (p.exclude_id && car.id === p.exclude_id) continue;
    const m = approved.get(modelSlug(car.make, car.model));
    if (!m) continue;
    if (p.powertrain && powertrainClass(car.powertrain) !== p.powertrain) continue;
    if (p.max_miles != null && car.miles > p.max_miles) continue;
    if (!(car.price > 0)) continue;
    const d = p.origin ? distanceFrom(p.origin, car) : null;
    if (radius != null && (d == null || d > radius)) continue;
    const median = m.inventory?.price_median ?? null;
    const vs = median ? car.price - median : null;
    pool.push({ car: { ...car, distance_miles: d }, vs_median: vs, median, why: '' });
  }
  const caps: (number | null)[] =
    p.max_price != null ? [p.max_price, p.max_price + 2000] : p.subject_price ? [p.subject_price + 2000, p.subject_price + 4000] : [null];
  let picks: Alternative[] = [];
  let widened = false;
  let cap: number | null = null;
  for (const c of caps) {
    cap = c;
    const within = pool
      .filter((a) => c == null || a.car.price <= c)
      .sort((a, b) => (a.vs_median ?? 0) - (b.vs_median ?? 0) || a.car.price - b.car.price || a.car.slug.localeCompare(b.car.slug));
    picks = [];
    const names = new Map<string, number>();
    for (const a of within) {
      const k = modelSlug(a.car.make, a.car.model);
      if ((names.get(k) ?? 0) >= 2) continue;
      if (picks.length === limit - 1 && names.size === 1 && names.has(k) && limit > 1) continue; // keep two models
      picks.push(a);
      names.set(k, (names.get(k) ?? 0) + 1);
      if (picks.length === limit) break;
    }
    if (picks.length >= limit) break;
    if (c !== caps[caps.length - 1]) widened = true;
  }
  for (const a of picks) a.why = whyLine(a, p.segment);
  return { picks, widened, cap };
}

function whyLine(a: Alternative, segment: string): string {
  const bits = [`Same segment (${segment})`, powertrainLabel(a.car.powertrain).toLowerCase()];
  if (a.vs_median != null && a.median) {
    const off = Math.abs(a.vs_median);
    bits.push(
      off < 250
        ? `priced at the median Bestest listing price for the ${a.car.make} ${a.car.model}`
        : `${money(off)} ${a.vs_median < 0 ? 'below' : 'above'} the median Bestest listing price for the ${a.car.make} ${a.car.model} (${money(a.median)})`
    );
  }
  return bits.join('; ');
}
