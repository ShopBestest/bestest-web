// MCP server definition: three read-only tools over the screened inventory.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CfWorkerJsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/cfworker';
import { z } from 'zod';
import { FeedError, type Curation, type CurationLoader, type CurationModel, type InventoryLoader } from './feed.js';
import { haversineMiles, lookupZip, normalizeZip, type LatLng } from './geo.js';
import { ALTERNATIVES_RULE, ALT_RADIUS_MILES, closestMatches, findAlternatives, type AltModel } from './alternatives.js';
import { criteriaFacts, formatCriteria } from './criteria.js';
import {
  AmbiguousError,
  BODY_STYLES,
  DEFAULT_LIMIT,
  DEFAULT_RADIUS_MILES,
  MAX_LIMIT,
  SEGMENT_PATHS,
  findCar,
  fold,
  powertrainClass,
  powertrainLabel,
  listSegments,
  resolveBody,
  resolveSegment,
  searchCars,
  uniqueSegments,
  type Car,
  type CarWithDistance,
  type PowertrainFilter,
  type SearchResult,
  type SegmentSummary
} from './inventory.js';

export const SERVER_VERSION = '1.1.0';

export interface ServerOptions {
  loadInventory: InventoryLoader;
  /** Optional: Bestest's model-level verdicts, used to explain an empty make/model search. */
  loadCuration?: CurationLoader;
  siteUrl: string;
  /** Optional query tag added to every Bestest link the tools return, e.g. "bst_src=claude_connector". */
  linkTag?: string;
  /** Upload time of the inventory (feed Worker header), ISO; null or absent when unknown. */
  inventoryAsOf?: () => string | null;
}

const PT_FORMAT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit'
});

/** "Inventory as of Dec 4, 2026, 7:25 am PT." from the feed's upload time; without one, no date. */
export function inventoryAsOf(updated: string | null | undefined, cars: Car[]): { text: string; iso: string | null } {
  const tail = ' Listings refresh each morning from dealer inventory feeds.';
  if (updated && !Number.isNaN(Date.parse(updated))) {
    const t = PT_FORMAT.format(new Date(updated)).replace(' AM', ' am').replace(' PM', ' pm');
    return { text: `Inventory as of ${t} PT.${tail}`, iso: new Date(updated).toISOString() };
  }
  // No upload time: say nothing about the date rather than guess one (first-seen dates lag the refresh).
  void cars;
  return { text: tail.trim(), iso: null };
}

/** Which assistant is calling, from its User-Agent, as a GA4 link tag (2026-11-30, Jason's go). */
export function linkTagFor(userAgent: string | null | undefined): string {
  const ua = userAgent || '';
  if (/claude|anthropic/i.test(ua)) return 'bst_src=claude_connector';
  if (/openai|chatgpt/i.test(ua)) return 'bst_src=chatgpt_connector';
  return 'bst_src=mcp_connector';
}

/** Add the tag to every link to the Bestest site in a string or a result object. The `site` field stays clean. */
export function tagLinks<T>(value: T, siteUrl: string, tag: string | undefined): T {
  if (!tag) return value;
  const base = siteUrl.replace(/\/$/, '');
  const esc = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${esc}(?:/[^\\s)\\]"'<>]*)?`, 'g');
  const tagOne = (m: string): string => {
    const trail = m.match(/[.,;:!]+$/)?.[0] ?? '';
    const u = trail ? m.slice(0, -trail.length) : m;
    if (u.includes('bst_src=')) return m;
    const [path, hash] = u.split('#');
    return `${path}${path.includes('?') ? '&' : '?'}${tag}${hash !== undefined ? '#' + hash : ''}${trail}`;
  };
  const walk = (v: unknown, key?: string): unknown => {
    if (typeof v === 'string') return key === 'site' ? v : v.replace(re, tagOne);
    if (Array.isArray(v)) return v.map((x) => walk(x));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    return v;
  };
  return walk(value) as T;
}

/** One line that goes on every response. */
export function screenNote(siteUrl: string): string {
  return `Every car listed passed Bestest's screen: approved model, year and trim, under 50K miles, sold by a factory-authorized (franchised new-car) dealership, which may be another brand's store. ${siteUrl}`;
}

export function vdpUrl(siteUrl: string, car: Pick<Car, 'slug'>): string {
  // VDP pattern confirmed from js/srp-engine.js mapRecord(): href = '/used/' + slug
  return `${siteUrl.replace(/\/$/, '')}/used/${car.slug}`;
}

export function segmentUrl(siteUrl: string, segment: string): string | null {
  const path = SEGMENT_PATHS[segment];
  return path ? `${siteUrl.replace(/\/$/, '')}${path}` : null;
}

const money = (n: number) => (n > 0 ? `$${n.toLocaleString('en-US')}` : 'Price on request');
const rangeFmt = (c: Pick<Car, 'evRange' | 'powertrain'>) =>
  c.evRange == null ? null : powertrainClass(c.powertrain) === 'plug-in hybrid' ? `EPA ${c.evRange} mi electric range` : `EPA ${c.evRange} mi range`;
const milesFmt = (n: number) => `${n.toLocaleString('en-US')} mi`;
const distFmt = (d: number | null) => (d == null ? null : d < 1.5 ? '1 mi away' : `${Math.round(d)} mi away`);

export function carToPublic(siteUrl: string, c: CarWithDistance | Car) {
  const distance = 'distance_miles' in c ? c.distance_miles : null;
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    year: c.year,
    make: c.make,
    model: c.model,
    trim: c.trim,
    price: c.price,
    miles: c.miles,
    powertrain: c.powertrain ? powertrainLabel(c.powertrain) : 'Gas',
    powertrain_type: powertrainClass(c.powertrain),
    segment: c.segment,
    body: c.body,
    dealer: c.dealer,
    dealer_city: c.city,
    distance_miles: distance == null ? null : Math.round(distance * 10) / 10,
    certified_pre_owned: c.certified,
    exterior_color: c.color,
    paint_name: c.paint,
    interior_color: c.interior,
    epa_electric_range_miles: c.evRange,
    first_seen: c.firstSeen,
    url: vdpUrl(siteUrl, c),
    image_url: c.image && !PLACEHOLDER_IMG.test(c.image) ? c.image : null // feed value verbatim; never a rebuilt Cloudinary URL
  };
}

// A stand-in image is not a photo of the car (12/5): our "Awaiting dealer photos" card, the older "Picture this"
// image, and dealer "coming soon" images send no photo, so an assistant never shows one as the car.
export const PLACEHOLDER_IMG = /placeholder|picture(?:%20|\s)this|69cd4f0a44ad3dd91397ce5b|notfound|coming[-_]?soon|photo[-_]unavailable/i;

/**
 * Title plus trim without repeating words: feed titles can already end with the start of
 * the trim ("2023 Toyota RAV4 Hybrid" + "Hybrid XLE" -> "2023 Toyota RAV4 Hybrid XLE").
 */
export function displayName(title: string, trim: string): string {
  const t = title.trim();
  const tr = trim.trim();
  if (!tr) return t;
  const tw = t.split(/\s+/);
  const rw = tr.split(/\s+/);
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  // Live feed titles are "{year} {make} {model} {trim}" and a few reorder the trim words
  // ("2023 Kia Sportage Hybrid LX" / "LX Hybrid", "... Santa Fe Hybrid Limited" / "Limited HEV").
  // If every trim word (ignoring powertrain codes) is already in the title, the title is enough.
  const titleWords = new Set(tw.map((w) => w.toLowerCase()));
  const codes = new Set(['hev', 'phev', 'bev', 'mhev', 'ev']);
  if (rw.every((w) => titleWords.has(w.toLowerCase()) || codes.has(w.toLowerCase()))) return t;
  for (let k = Math.min(tw.length, rw.length); k > 0; k--) {
    const tail = tw.slice(tw.length - k);
    if (tail.every((w, i) => same(w, rw[i]))) return [...tw, ...rw.slice(k)].join(' ');
  }
  return `${t} ${tr}`;
}

export function carLine(siteUrl: string, c: CarWithDistance | Car): string {
  const p = carToPublic(siteUrl, c);
  const bits = [money(p.price), milesFmt(p.miles)];
  if (p.powertrain) bits.push(p.powertrain);
  const r = rangeFmt(c);
  if (r) bits.push(r);
  if (p.exterior_color) bits.push(p.paint_name || p.exterior_color);
  if (p.certified_pre_owned) bits.push('Certified pre-owned');
  const where = [p.dealer, p.dealer_city].filter(Boolean).join(', ');
  const d = distFmt(p.distance_miles);
  return `- ${displayName(p.title, p.trim)} — ${bits.join(' · ')} — ${where}${d ? ` (${d})` : ''}\n  ${p.url}`;
}

interface ToolText {
  [key: string]: unknown;
  content: { type: 'text'; text: string }[];
  structuredContent?: Record<string, unknown>;
  isError?: boolean;
}

function baseTextResult(text: string, structured?: Record<string, unknown>): ToolText {
  return { content: [{ type: 'text', text }], structuredContent: structured };
}

function errorResult(message: string): ToolText {
  return { content: [{ type: 'text', text: message }], isError: true };
}

function describeFilters(args: Record<string, unknown>, zipLabel: string | null): string {
  const parts: string[] = [];
  if (args.segment) parts.push(String(args.segment));
  if (args.make) parts.push(String(args.make));
  if (args.model) parts.push(String(args.model));
  if (args.powertrain) parts.push(String(args.powertrain));
  if (args.trim) parts.push(`${args.trim} trim`);
  if (args.body) parts.push(String(args.body));
  if (args.color) parts.push(String(args.color));
  if (args.certified === true) parts.push('certified pre-owned');
  if (args.certified === false) parts.push('not certified');
  if (args.min_year) parts.push(`${args.min_year}+`);
  if (args.min_price) parts.push(`at least ${money(Number(args.min_price))}`);
  if (args.max_price) parts.push(`under ${money(Number(args.max_price))}`);
  if (args.min_ev_range) parts.push(`EPA range ${args.min_ev_range}+ mi`);
  if (args.max_miles) parts.push(`under ${milesFmt(Number(args.max_miles))}`);
  if (zipLabel) parts.push(zipLabel);
  return parts.length ? parts.join(', ') : 'all screened cars';
}

export function formatSearch(siteUrl: string, result: SearchResult, filters: string): string {
  const note = screenNote(siteUrl);
  if (result.total === 0) {
    return [
      `No screened cars currently qualify for: ${filters}.`,
      'Widen the radius, raise the price or mileage cap, or drop a filter and search again.',
      note
    ].join('\n');
  }
  const first = result.offset + 1;
  const last = result.offset + result.cars.length;
  const head =
    result.total === result.cars.length && result.offset === 0
      ? `${result.total} screened car${result.total === 1 ? ' qualifies' : 's qualify'} for: ${filters} (sorted by ${result.sort}).`
      : `${result.total} screened cars qualify for: ${filters}. Showing ${first}–${last}, sorted by ${result.sort}.`;
  return [head, ...result.cars.map((c) => carLine(siteUrl, c)), note].join('\n');
}

export function formatCar(siteUrl: string, c: Car): string {
  const p = carToPublic(siteUrl, c);
  const rows = [
    displayName(p.title, p.trim),
    `Price: ${money(p.price)}`,
    `Miles: ${milesFmt(p.miles)}`,
    p.powertrain ? `Powertrain: ${p.powertrain}` : null,
    p.segment ? `Segment: ${p.segment}${p.body ? ` (${p.body})` : ''}` : null,
    rangeFmt(c) ? `${rangeFmt(c)} (EPA estimate for this version)` : null,
    p.exterior_color ? `Exterior: ${p.paint_name ? `${p.paint_name} (${p.exterior_color})` : p.exterior_color}` : null,
    p.interior_color ? `Interior: ${p.interior_color}` : null,
    `Dealer: ${[p.dealer, p.dealer_city].filter(Boolean).join(', ')}`,
    p.certified_pre_owned ? 'Certified pre-owned: yes' : null,
    p.first_seen ? `On Bestest since: ${p.first_seen}` : null,
    `Listing: ${p.url}`,
    p.image_url ? `Photo: ${p.image_url}` : null,
    screenNote(siteUrl)
  ];
  return rows.filter(Boolean).join('\n');
}

export function formatSegments(siteUrl: string, segs: SegmentSummary[]): string {
  const lines = segs.map((s) => {
    const range = s.min_price === s.max_price ? money(s.min_price) : `${money(s.min_price)}–${money(s.max_price)}`;
    const url = segmentUrl(siteUrl, s.segment);
    return `- ${s.segment}: ${s.count} screened car${s.count === 1 ? '' : 's'}, ${range} (median ${money(s.median_price)})${
      url ? ` — ${url}` : ''
    }`;
  });
  return ['Screened inventory by segment (Orange County, CA):', ...lines, screenNote(siteUrl)].join('\n');
}

const SEGMENT_NAMES = Object.keys(SEGMENT_PATHS).join(', ');

/** Find the curation row for a make/model query (model may be a variant such as "RAV4 Hybrid"). */
export function matchCuration(cur: Curation, make?: string, model?: string): { row: CurationModel; variant: string | null } | null {
  if (!model) return null;
  const fm = fold(model);
  const fk = make ? fold(make) : null;
  const rows = cur.models.filter((m) => !fk || fold(m.make) === fk);
  for (const m of rows) {
    if (fold(m.model) === fm) return { row: m, variant: null };
    const v = (m.variants || []).find((x) => fold(x.model) === fm);
    if (v) return { row: m, variant: v.model };
  }
  // "Rogue Sport" vs "Rogue": fall back to the longest model name the query starts with.
  const prefix = rows
    .filter((m) => fm.startsWith(fold(m.model)))
    .sort((a, b) => fold(b.model).length - fold(a.model).length)[0];
  return prefix ? { row: prefix, variant: null } : null;
}

/** Drop first-person sentences ("here's how I'd shop for one"): the reason text runs unbylined here. */
export function dropFirstPerson(text: string): string {
  return text
    .split(/\n\n+/)
    .map((para) =>
      (para.match(/[^.!?]+[.!?]+["')]?\s*/g) || [para])
        .filter((sent) => !/\b(I|I'd|I'm|I've|I'll|me|my)\b|\bI\u2019(d|m|ve|ll)\b/.test(sent))
        .join('')
        .trim()
    )
    .filter(Boolean)
    .join('\n\n');
}

function trimAtSentence(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.\n'));
  return (end > max * 0.5 ? cut.slice(0, end + 1) : cut) + ' …';
}

/** Bestest's model-level verdict, worded for an assistant to relay. */
export function formatVerdict(siteUrl: string, cur: Curation, hit: { row: CurationModel; variant: string | null }): { text: string; status: string; url: string | null } {
  const site = siteUrl.replace(/\/$/, '');
  const { row } = hit;
  const name = `${row.make} ${hit.variant ?? row.model}`;
  const status = (hit.variant && row.variants?.find((v) => v.model === hit.variant)?.status) || row.status;
  const vocab = cur.status_vocabulary || {};
  if (status === 'not_recommended') {
    const url = `${site}/best-used/${row.slug}`;
    const reason = row.reason ? trimAtSentence(dropFirstPerson(row.reason.trim()), 2200) : vocab.not_recommended || '';
    return { status, url, text: `Bestest's verdict: Bestest does not recommend the ${name}, so it lists none.\nBestest's reason: ${reason}\nFull write-up: ${url}` };
  }
  if (status === 'not_listed') {
    const url = row.segment_url || null;
    return {
      status,
      url,
      text: `Bestest's verdict: the ${name} is not on Bestest's list (${(vocab.not_listed || 'did not clear the screen').replace(/\.$/, '')}). ` +
        (url ? `The ${row.segment || 'segment'} models Bestest does list: ${url}` : '')
    };
  }
  if (status === 'cpo_only') {
    return { status, url: row.segment_url || null, text: `Bestest's verdict: the ${name} is listed only when certified pre-owned. None qualify with these filters right now.` };
  }
  if (status === 'conditional') {
    return { status, url: row.segment_url || null, text: `Bestest's verdict: the ${name} passes only in certain years, trims or powertrains. None qualify with these filters right now.` };
  }
  return {
    status,
    url: row.segment_url || null,
    text: `Bestest's verdict: the ${name} is on Bestest's approved list${status === 'fun' ? ' (Just for Fun)' : ''}; none qualify with these filters right now.`
  };
}

export function createMcpServer(opts: ServerOptions): McpServer {
  const { loadInventory, loadCuration, siteUrl, linkTag } = opts;
  const asOfFn = opts.inventoryAsOf ?? loadInventory.asOf;
  const textResult = (text: string, structured?: Record<string, unknown>): ToolText =>
    tagLinks(baseTextResult(text, structured), siteUrl, linkTag);
  const server = new McpServer(
    {
      name: 'bestest',
      title: 'Bestest',
      version: SERVER_VERSION,
      websiteUrl: siteUrl
    },
    {
      jsonSchemaValidator: new CfWorkerJsonSchemaValidator(),
      instructions:
        'Bestest is a curated used-car marketplace for Orange County, California. Every car in its inventory ' +
        'has already passed a screen: an approved model, year and trim, under 50,000 miles, sold by a ' +
        'factory-authorized (franchised new-car) dealership of any brand. Inventory refreshes each morning. ' +
        'search_cars finds screened cars by segment, make, model, trim, body style, powertrain, color, certified status, ' +
        'price, mileage, year, EPA electric range and distance from a zip code; get_car returns one listing; ' +
        'compare_cars lines up two to four listings and works out the differences; find_alternatives applies ' +
        "Bestest's published alternatives rule; get_bestest_criteria states what Bestest checks and what it does not know; " +
        'list_segments gives an overview. When a make/model search finds nothing, the result starts with ' +
        "Bestest's verdict on that model, and an empty search lists the closest matches with what each misses by."
    }
  );

  async function inventory(): Promise<Car[]> {
    return loadInventory();
  }

  function asOf(cars: Car[]) {
    return inventoryAsOf(asOfFn ? asOfFn() : null, cars);
  }

  function handleError(e: unknown): ToolText {
    if (e instanceof AmbiguousError) return errorResult(e.message);
    if (e instanceof FeedError) return errorResult(`Bestest inventory is temporarily unavailable (${e.message}). Try again in a minute.`);
    throw e;
  }

  function originFrom(zip: unknown): { origin: LatLng | null; error: string | null; zip: string | null } {
    if (zip == null || String(zip).trim() === '') return { origin: null, error: null, zip: null };
    const z = normalizeZip(zip as string | number);
    if (!z) return { origin: null, error: `"${zip}" is not a 5-digit US zip code.`, zip: null };
    const origin = lookupZip(z);
    if (!origin) {
      return {
        origin: null,
        zip: z,
        error:
          `Zip ${z} is outside the area Bestest can measure distance from (Orange County and nearby Southern California). ` +
          'Search again without a zip, or use a nearby Orange County zip such as 92868 (Orange).'
      };
    }
    return { origin, error: null, zip: z };
  }

  const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

  server.registerTool(
    'search_cars',
    {
      title: 'Search screened used cars',
      description:
        'Search Bestest\'s screened used-car inventory in Orange County, CA. Every result is a car that already ' +
        'passed Bestest\'s screen (approved model, year and trim; under 50K miles; franchised new-car dealership of any brand). ' +
        'Filter by segment, make, model, trim, body style, powertrain, exterior color, certified pre-owned, price range, max miles, ' +
        'min year, minimum EPA electric range, and distance from a zip code. ' +
        'Returns title, price, miles, colors, certified status, EPA range for EVs and plug-ins, dealer and city, distance (when a zip is given), ' +
        'listing URL, photo URL and the time the inventory was last refreshed. ' +
        'When nothing matches, the result lists up to three closest matches and what each misses by. ' +
        "When a make/model search finds no cars, the result leads with Bestest's verdict on that model (approved, not listed, or not recommended with Bestest's reason and a link), " +
        'so it also answers "is a used [model] a good buy?" for models Bestest does not list. ' +
        `Segments: ${SEGMENT_NAMES}. Body styles: ${BODY_STYLES.join(', ')}.`,
      inputSchema: {
        segment: z
          .string()
          .max(60)
          .optional()
          .describe('Segment name, e.g. "Compact SUV", "Minivan", "Hybrids", "Electric Vehicles", "Luxury Midsize SUV".'),
        make: z.string().max(40).optional().describe('Make, e.g. "Toyota", "Honda", "Lexus".'),
        model: z.string().max(60).optional().describe('Model, e.g. "RAV4", "CR-V", "Model 3". Prefix match.'),
        trim: z.string().max(60).optional().describe('Trim words, e.g. "XLE", "Limited", "Long Range". Matches anywhere in the trim.'),
        body: z.string().max(30).optional().describe(`Body style: ${BODY_STYLES.join(', ')} (also "truck", "van", "crossover").`),
        powertrain: z
          .enum(['gas', 'hybrid', 'plug-in hybrid', 'electric'])
          .optional()
          .describe('Powertrain class.'),
        color: z
          .string()
          .max(60)
          .optional()
          .describe('Exterior color, e.g. "white", or several: "white, silver". Matches the base color or the paint name.'),
        certified: z.boolean().optional().describe('true = certified pre-owned only; false = only cars that are not certified.'),
        min_price: z.number().int().positive().optional().describe('Minimum price in USD.'),
        max_price: z.number().int().positive().optional().describe('Maximum price in USD.'),
        max_miles: z.number().int().positive().optional().describe('Maximum odometer miles.'),
        min_year: z.number().int().min(1990).max(2100).optional().describe('Earliest model year to include.'),
        min_ev_range: z
          .number()
          .int()
          .positive()
          .max(1000)
          .optional()
          .describe('Minimum EPA electric range in miles (EVs: full charge; plug-in hybrids: electric miles). Cars with no EPA figure are left out.'),
        zip: z
          .union([z.string(), z.number().int()])
          .optional()
          .describe('5-digit US zip (Orange County / Southern California) to measure distance from and sort by.'),
        radius_miles: z
          .number()
          .positive()
          .max(500)
          .optional()
          .describe(`Search radius around zip in miles. Default ${DEFAULT_RADIUS_MILES}. Ignored without zip.`),
        sort: z
          .enum(['price', 'miles', 'distance'])
          .optional()
          .describe('Sort order. Default: distance when zip is given, otherwise price (low to high).'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(MAX_LIMIT)
          .optional()
          .describe(`Results to return, 1–${MAX_LIMIT}. Default ${DEFAULT_LIMIT}.`),
        offset: z.number().int().min(0).optional().describe('Skip this many results (for paging).')
      },
      annotations: { title: 'Search screened used cars', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Searching Bestest\'s screened inventory',
        'openai/toolInvocation/invoked': 'Searched Bestest\'s screened inventory'
      }
    },
    async (args) => {
      const o = originFrom(args.zip);
      if (o.error) return errorResult(o.error);
      const origin = o.origin;
      const zipLabel = o.zip ? `within ${args.radius_miles ?? DEFAULT_RADIUS_MILES} mi of ${o.zip}` : null;
      if (args.sort === 'distance' && !origin) return errorResult('sort "distance" needs a zip code.');
      if (args.body && !resolveBody(args.body)) {
        return errorResult(`Unknown body style "${args.body}". Valid body styles: ${BODY_STYLES.join(', ')}.`);
      }
      try {
        const cars = await inventory();
        const params = {
          segment: args.segment,
          make: args.make,
          model: args.model,
          trim: args.trim,
          body: args.body ? resolveBody(args.body) ?? undefined : undefined,
          powertrain: args.powertrain,
          color: args.color,
          certified: args.certified,
          min_price: args.min_price,
          max_price: args.max_price,
          max_miles: args.max_miles,
          min_year: args.min_year,
          min_range: args.min_ev_range,
          origin,
          radius_miles: args.radius_miles,
          sort: args.sort,
          limit: args.limit,
          offset: args.offset
        };
        const result = searchCars(cars, params);
        const filters = describeFilters(args as Record<string, unknown>, zipLabel);
        if (result.total === 0 && args.segment && !resolvesKnownSegment(args.segment, cars)) {
          return errorResult(`Unknown segment "${args.segment}". Valid segments: ${SEGMENT_NAMES}.`);
        }
        let verdict: ReturnType<typeof formatVerdict> | null = null;
        if (result.total === 0 && args.model && loadCuration) {
          const cur = await loadCuration().catch(() => null);
          const hit = cur ? matchCuration(cur, args.make, args.model) : null;
          if (cur && hit) verdict = formatVerdict(siteUrl, cur, hit);
        }
        const listed = !verdict || !['not_recommended', 'not_listed'].includes(verdict.status);
        const closest = result.total === 0 && listed ? closestMatches(cars, params) : [];
        const when = asOf(cars);
        const parts = [verdict ? `${verdict.text}\n` : '', formatSearch(siteUrl, result, filters)];
        if (closest.length) {
          parts.push(
            '',
            `Closest matches (${closest.length}), each missing at least one filter:`,
            ...closest.map((m) => `${carLine(siteUrl, m.car)}\n  Misses: ${m.misses.join('; ')}`)
          );
        }
        parts.push(when.text);
        return textResult(parts.filter((x, i) => !(i === 0 && x === '')).join('\n'), {
          ...(verdict ? { bestest_verdict: { status: verdict.status, url: verdict.url } } : {}),
          total: result.total,
          offset: result.offset,
          sort: result.sort,
          cars: result.cars.map((c) => carToPublic(siteUrl, c)),
          ...(closest.length
            ? { closest_matches: closest.map((m) => ({ car: carToPublic(siteUrl, m.car), misses: m.misses })) }
            : {}),
          inventory_as_of: when.iso,
          note: screenNote(siteUrl),
          site: siteUrl
        });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  server.registerTool(
    'get_car',
    {
      title: 'Get one screened car',
      description:
        'Get a single screened car from Bestest by its slug or id (from a search result), or by its listing URL. ' +
        'Returns price, miles, powertrain, EPA range for EVs and plug-ins, exterior and interior color, certified status, ' +
        'segment, dealer and city, the date Bestest first listed it, listing URL and photo URL.',
      inputSchema: {
        slug: z.string().max(200).optional().describe('Listing slug, e.g. "2022-toyota-rav4-hybrid-xle-abc123", or the full listing URL.'),
        id: z.string().max(100).optional().describe('Listing id from search_cars.'),
        zip: z.union([z.string(), z.number().int()]).optional().describe('Optional 5-digit zip to include distance to the dealer.')
      },
      annotations: { title: 'Get one screened car', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Looking up the listing on Bestest',
        'openai/toolInvocation/invoked': 'Looked up the listing on Bestest'
      }
    },
    async (args) => {
      const key = (args.slug || args.id || '').trim();
      if (!key) return errorResult('Pass a slug or an id.');
      try {
        const cars = await inventory();
        const car = findCar(cars, key);
        if (!car) {
          return errorResult(
            `No screened car matches "${key}". It may have sold or been removed. Use search_cars to find current listings.`
          );
        }
        let withDistance: CarWithDistance = { ...car, distance_miles: null };
        if (args.zip) {
          const zip = normalizeZip(args.zip);
          const origin = zip ? lookupZip(zip) : null;
          if (origin && car.lat != null && car.lng != null) {
            withDistance = { ...car, distance_miles: haversineMiles(origin.lat, origin.lng, car.lat, car.lng) };
          }
        }
        const pub = carToPublic(siteUrl, withDistance);
        const when = asOf(cars);
        const text =
          formatCar(siteUrl, car) + (pub.distance_miles != null ? `\nDistance: ${distFmt(pub.distance_miles)}` : '') + `\n${when.text}`;
        return textResult(text, { car: pub, inventory_as_of: when.iso, note: screenNote(siteUrl), site: siteUrl });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  server.registerTool(
    'compare_cars',
    {
      title: 'Compare screened cars',
      description:
        'Compare two to four screened Bestest listings side by side (by slug, id or listing URL). Returns each car\'s price, miles, ' +
        'model year, powertrain, EPA range, colors, certified status, dealer and distance, then the differences worked out: ' +
        'price and mileage gaps, newest and oldest, which are certified, closest dealer, and how long each has been on Bestest. ' +
        'Listings that have sold or left the inventory are named as unavailable.',
      inputSchema: {
        cars: z
          .array(z.string().max(200))
          .min(2)
          .max(4)
          .describe('Two to four listing slugs, ids or listing URLs from search_cars.'),
        zip: z.union([z.string(), z.number().int()]).optional().describe('Optional 5-digit zip to include distance to each dealer.')
      },
      annotations: { title: 'Compare screened cars', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Comparing Bestest listings',
        'openai/toolInvocation/invoked': 'Compared Bestest listings'
      }
    },
    async (args) => {
      const o = originFrom(args.zip);
      if (o.error) return errorResult(o.error);
      try {
        const cars = await inventory();
        const found: CarWithDistance[] = [];
        const missing: string[] = [];
        for (const key of args.cars) {
          const c = findCar(cars, key);
          if (!c) missing.push(key);
          else if (!found.some((f) => f.id === c.id)) {
            found.push({ ...c, distance_miles: o.origin && c.lat != null && c.lng != null ? haversineMiles(o.origin.lat, o.origin.lng, c.lat, c.lng) : null });
          }
        }
        const when = asOf(cars);
        if (found.length < 2) {
          return errorResult(
            `Need at least two current listings to compare; ${missing.length} of ${args.cars.length} were not found (they may have sold): ${missing.join(', ')}.`
          );
        }
        const text = formatComparison(siteUrl, found, missing) + `\n${when.text}`;
        return textResult(text, {
          cars: found.map((c) => carToPublic(siteUrl, c)),
          differences: comparisonFacts(found),
          unavailable: missing,
          inventory_as_of: when.iso,
          note: screenNote(siteUrl),
          site: siteUrl
        });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  server.registerTool(
    'find_alternatives',
    {
      title: 'Find alternatives on Bestest',
      description:
        'Find up to three screened cars that are alternatives to a listing (slug, id or URL), a model (make and model, ' +
        'including models Bestest does not list), or a segment, by Bestest\'s published alternatives rule: ' +
        ALTERNATIVES_RULE +
        ' Optional shopper limits (max price, max miles, powertrain, zip and radius) apply on top. Each pick says why it qualifies. ' +
        "For a model Bestest does not list, the result starts with Bestest's verdict on it.",
      inputSchema: {
        car: z.string().max(200).optional().describe('A listing slug, id or listing URL to find alternatives to.'),
        make: z.string().max(40).optional().describe('Make of the model to find alternatives to.'),
        model: z.string().max(60).optional().describe('Model to find alternatives to, e.g. "RAV4 Hybrid", "Rogue".'),
        segment: z.string().max(60).optional().describe('Segment, when no car or model is given, e.g. "Compact SUV".'),
        powertrain: z.enum(['gas', 'hybrid', 'plug-in hybrid', 'electric']).optional().describe('Keep alternatives to this powertrain.'),
        max_price: z.number().int().positive().optional().describe('Shopper\'s maximum price in USD; replaces the rule\'s price limit.'),
        max_miles: z.number().int().positive().optional().describe('Maximum odometer miles.'),
        zip: z.union([z.string(), z.number().int()]).optional().describe('5-digit Orange County zip; the rule keeps picks within 15 miles.'),
        radius_miles: z.number().positive().max(500).optional().describe(`Radius around zip in miles. Default ${ALT_RADIUS_MILES}.`)
      },
      annotations: { title: 'Find alternatives on Bestest', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Finding alternatives on Bestest',
        'openai/toolInvocation/invoked': 'Found alternatives on Bestest'
      }
    },
    async (args) => {
      if (!args.car && !args.model && !args.segment) return errorResult('Pass a car, a model, or a segment.');
      const o = originFrom(args.zip);
      if (o.error) return errorResult(o.error);
      if (!loadCuration) return errorResult('Bestest\'s model list is temporarily unavailable. Try again in a minute.');
      try {
        const [cars, cur] = await Promise.all([inventory(), loadCuration().catch(() => null)]);
        if (!cur) return errorResult('Bestest\'s model list is temporarily unavailable. Try again in a minute.');
        let segment: string | null = null;
        let subjectPrice: number | null = null;
        let subject = '';
        let excludeId: string | undefined;
        let verdict: ReturnType<typeof formatVerdict> | null = null;
        let powertrain = args.powertrain;
        if (args.car) {
          const c = findCar(cars, args.car);
          if (!c) return errorResult(`No screened car matches "${args.car}". It may have sold. Pass the make and model instead.`);
          segment = c.segment;
          subjectPrice = c.price || null;
          subject = `the ${displayName(c.title, c.trim)} at ${money(c.price)}`;
          excludeId = c.id;
        } else if (args.model) {
          const hit = matchCuration(cur, args.make, args.model);
          const inStock = cars.find((c) => (!args.make || fold(c.make).startsWith(fold(args.make))) && fold(c.model) === fold(args.model!));
          segment = hit?.row.segment ?? inStock?.segment ?? null;
          if (!segment) return errorResult(`Bestest has no record of "${[args.make, args.model].filter(Boolean).join(' ')}". Pass a segment instead.`);
          if (hit) {
            const v = formatVerdict(siteUrl, cur, hit);
            if (v.status !== 'approved') verdict = v;
          }
          subjectPrice = (hit?.row as AltModel | undefined)?.inventory?.price_median ?? null;
          subject = `the ${hit ? `${hit.row.make} ${hit.variant ?? hit.row.model}` : args.model}`;
          if (!powertrain) powertrain = powertrainFromName(args.model);
        } else {
          try {
            segment = resolveSegment(args.segment!, uniqueSegments(cars));
          } catch (e) {
            return handleError(e);
          }
          if (!segment) return errorResult(`Unknown segment "${args.segment}". Valid segments: ${SEGMENT_NAMES}.`);
          subject = `the ${segment} segment`;
        }
        if (segment === 'Fun Cars') {
          return textResult(
            `${verdict ? verdict.text + '\n\n' : ''}Bestest's alternatives rule never picks from Just for Fun, so there are no alternatives for ${subject}.\n${asOf(cars).text}`,
            { picks: [], note: screenNote(siteUrl), site: siteUrl }
          );
        }
        const res = findAlternatives(cars, cur.models as AltModel[], {
          segment,
          subject_price: subjectPrice,
          exclude_id: excludeId,
          max_price: args.max_price,
          max_miles: args.max_miles,
          powertrain,
          origin: o.origin,
          radius_miles: args.radius_miles
        });
        const when = asOf(cars);
        const capWords = res.cap ? ` up to ${money(res.cap)}` : '';
        const where = o.zip ? ` within ${args.radius_miles ?? ALT_RADIUS_MILES} mi of ${o.zip}` : '';
        const head = res.picks.length
          ? `Alternatives to ${subject}: ${res.picks.length} screened ${segment} car${res.picks.length === 1 ? '' : 's'}${capWords}${where}${
              powertrain ? `, ${powertrain}` : ''
            }${res.widened ? ' (price limit widened by $2,000 because fewer than three qualified)' : ''}.`
          : `No screened ${segment} cars qualify as alternatives to ${subject}${capWords}${where}${powertrain ? `, ${powertrain}` : ''}. Raise the price limit, widen the radius or drop the powertrain to see more.`;
        const lines = res.picks.map((a) => `${carLine(siteUrl, a.car)}\n  Why: ${a.why}`);
        const text = [verdict ? verdict.text + '\n' : '', head, ...lines, `Rule: ${ALTERNATIVES_RULE}`, screenNote(siteUrl), when.text]
          .filter(Boolean)
          .join('\n');
        return textResult(text, {
          ...(verdict ? { bestest_verdict: { status: verdict.status, url: verdict.url } } : {}),
          segment,
          price_cap: res.cap,
          widened: res.widened,
          picks: res.picks.map((a) => ({ car: carToPublic(siteUrl, a.car), why: a.why, vs_model_median: a.vs_median })),
          rule: ALTERNATIVES_RULE,
          inventory_as_of: when.iso,
          note: screenNote(siteUrl),
          site: siteUrl
        });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  server.registerTool(
    'get_bestest_criteria',
    {
      title: 'What Bestest checks',
      description:
        'State what Bestest checks on every car it lists (approved model, year, trim and powertrain; age; mileage; ' +
        'factory-authorized dealer; certified status; daily refresh) and what it does not check or know (accident and title ' +
        'history, owners, condition, open recalls on the specific car, final price, options, whether the car is still on the lot), ' +
        'with live counts of cars, dealers and model years and links to the methodology and the full model list.',
      inputSchema: {},
      annotations: { title: 'What Bestest checks', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Reading Bestest\'s screening rules',
        'openai/toolInvocation/invoked': 'Read Bestest\'s screening rules'
      }
    },
    async () => {
      try {
        const cars = await inventory();
        const facts = criteriaFacts(cars);
        const when = asOf(cars);
        return textResult(formatCriteria(siteUrl, facts, when.text), {
          ...facts,
          inventory_as_of: when.iso,
          methodology: `${siteUrl.replace(/\/$/, '')}/methodology`,
          site: siteUrl
        });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  server.registerTool(
    'list_segments',
    {
      title: 'List segments in screened inventory',
      description:
        'List the vehicle segments in Bestest\'s screened inventory right now, with the number of qualifying cars, ' +
        'the price range and median, and the link to the segment page on shopbestest.com. Useful for seeing what is ' +
        'available right now or finding an exact segment name.',
      inputSchema: {},
      annotations: { title: 'List segments in screened inventory', ...READ_ONLY },
      _meta: {
        'openai/toolInvocation/invoking': 'Reading Bestest\'s screened inventory',
        'openai/toolInvocation/invoked': 'Read Bestest\'s screened inventory'
      }
    },
    async () => {
      try {
        const cars = await inventory();
        const segs = listSegments(cars);
        const when = asOf(cars);
        return textResult(`${formatSegments(siteUrl, segs)}\n${when.text}`, {
          total_cars: cars.length,
          segments: segs.map((s) => ({ ...s, url: segmentUrl(siteUrl, s.segment) })),
          inventory_as_of: when.iso,
          note: screenNote(siteUrl),
          site: siteUrl
        });
      } catch (e) {
        return handleError(e);
      }
    }
  );

  return server;
}

/** "RAV4 Hybrid" -> hybrid, "Tucson Plug-in Hybrid" -> plug-in hybrid, "Ioniq Electric" -> electric. */
export function powertrainFromName(model: string): PowertrainFilter | undefined {
  const q = fold(model);
  if (q.endsWith('pluginhybrid') || q.endsWith('phev') || q.endsWith('prime')) return 'plug-in hybrid';
  if (q.endsWith('hybrid')) return 'hybrid';
  if (q.endsWith('electric')) return 'electric';
  return undefined;
}

export interface ComparisonFacts {
  cheapest: string;
  price_gap: number;
  fewest_miles: string;
  miles_gap: number;
  newest_year: number;
  oldest_year: number;
  certified: string[];
  closest: string | null;
  longest_on_bestest: string | null;
}

function label(c: Car, i: number): string {
  return `Car ${i + 1}`;
}

export function comparisonFacts(cars: CarWithDistance[]): ComparisonFacts {
  const idx = (c: Car) => cars.indexOf(c as CarWithDistance);
  const by = <T,>(f: (c: CarWithDistance) => T, cmp: (a: T, b: T) => number) => [...cars].sort((a, b) => cmp(f(a), f(b)))[0];
  const priced = cars.filter((c) => c.price > 0);
  const cheap = priced.length ? by((c) => c.price, (a, b) => a - b) : cars[0];
  const prices = priced.map((c) => c.price);
  const miles = cars.map((c) => c.miles);
  const few = by((c) => c.miles, (a, b) => a - b);
  const withD = cars.filter((c) => c.distance_miles != null);
  const close = withD.length ? [...withD].sort((a, b) => a.distance_miles! - b.distance_miles!)[0] : null;
  const seen = cars.filter((c) => c.firstSeen);
  const longest = seen.length ? [...seen].sort((a, b) => (a.firstSeen! < b.firstSeen! ? -1 : 1))[0] : null;
  return {
    cheapest: label(cheap, idx(cheap)),
    price_gap: prices.length > 1 ? Math.max(...prices) - Math.min(...prices) : 0,
    fewest_miles: label(few, idx(few)),
    miles_gap: Math.max(...miles) - Math.min(...miles),
    newest_year: Math.max(...cars.map((c) => c.year)),
    oldest_year: Math.min(...cars.map((c) => c.year)),
    certified: cars.filter((c) => c.certified).map((c) => label(c, idx(c))),
    closest: close ? label(close, idx(close)) : null,
    longest_on_bestest: longest ? label(longest, idx(longest)) : null
  };
}

export function formatComparison(siteUrl: string, cars: CarWithDistance[], missing: string[]): string {
  const f = comparisonFacts(cars);
  const lines = [`Comparing ${cars.length} Bestest listings:`];
  cars.forEach((c, i) => {
    lines.push(`Car ${i + 1}: ${carLine(siteUrl, c).replace(/^- /, '')}${c.firstSeen ? `\n  On Bestest since ${c.firstSeen}` : ''}`);
  });
  const diffs = [
    `Price: ${f.cheapest} is the lowest; the spread is ${money(f.price_gap)}.`,
    `Miles: ${f.fewest_miles} has the fewest; the spread is ${f.miles_gap.toLocaleString('en-US')} miles.`,
    f.newest_year === f.oldest_year ? `Model year: all ${f.newest_year}.` : `Model years: ${f.oldest_year} to ${f.newest_year}.`,
    f.certified.length
      ? `Certified pre-owned: ${f.certified.length === cars.length ? 'all of them' : f.certified.join(', ')}.`
      : 'Certified pre-owned: none.',
    f.closest ? `Closest dealer: ${f.closest}.` : null,
    f.longest_on_bestest ? `Longest on Bestest: ${f.longest_on_bestest}.` : null
  ].filter(Boolean) as string[];
  lines.push('Differences:', ...diffs.map((d) => `- ${d}`));
  if (missing.length) lines.push(`Not found (may have sold): ${missing.join(', ')}.`);
  lines.push(screenNote(siteUrl));
  return lines.join('\n');
}

function resolvesKnownSegment(input: string, cars: Car[]): boolean {
  try {
    return resolveSegment(input, uniqueSegments(cars)) != null;
  } catch {
    return true; // ambiguous is reported by searchCars itself, not as "unknown"
  }
}
