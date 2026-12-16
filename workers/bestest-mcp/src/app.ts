// HTTP routing: the MCP transport plus a few plain endpoints. src/index.ts is the Worker entry
// and exports only the default handler (workerd rejects other kinds of exports from the entry).
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { createCurationLoader, createInventoryLoader, type CurationLoader, type FeedEnv, type InventoryLoader } from './feed.js';
import { zipCount } from './geo.js';
import { SERVER_VERSION, createMcpServer, linkTagFor } from './mcp.js';
import { ICON_URL, docsHtml } from './docs.js';

export interface Env extends FeedEnv {
  SITE_URL?: string;
  OPENAI_APPS_CHALLENGE?: string;
  /** Optional D1 log (bestest-feed-log, table mcp_calls). Absent in tests and local dev. */
  CALL_LOG?: D1Database;
  /** Optional per-IP rate limit (wrangler [[ratelimits]]). Absent in tests and local dev. */
  LIMITER?: { limit(opts: { key: string }): Promise<{ success: boolean }> };
}

export const TOOL_NAMES = ['search_cars', 'get_car', 'compare_cars', 'find_alternatives', 'get_bestest_criteria', 'list_segments'];

interface WaitCtx {
  waitUntil(p: Promise<unknown>): void;
}

/** Pull what is worth logging out of a JSON-RPC body (single message or batch). */
export function summarizeRpc(body: unknown): { rpc: string | null; tool: string | null; args: string | null; client: string | null }[] {
  const msgs = Array.isArray(body) ? body : [body];
  return msgs
    .filter((m): m is Record<string, any> => !!m && typeof m === 'object')
    .map((m) => {
      const params = (m.params && typeof m.params === 'object' ? m.params : {}) as Record<string, any>;
      const info = params.clientInfo && typeof params.clientInfo === 'object' ? params.clientInfo : null;
      return {
        rpc: typeof m.method === 'string' ? m.method : null,
        tool: m.method === 'tools/call' && typeof params.name === 'string' ? params.name : null,
        args: m.method === 'tools/call' && params.arguments ? JSON.stringify(params.arguments).slice(0, 500) : null,
        client: info ? `${info.name ?? ''}${info.version ? '/' + info.version : ''}`.slice(0, 120) : null
      };
    });
}

async function logCalls(db: D1Database, request: Request, body: unknown, status: number): Promise<void> {
  try {
    const cf = ((request as any).cf || {}) as Record<string, any>;
    const ts = new Date().toISOString();
    const ua = (request.headers.get('user-agent') || '').slice(0, 300);
    const rows = summarizeRpc(body).filter((r) => r.rpc && !r.rpc.startsWith('notifications/'));
    if (!rows.length) return;
    await db.batch(
      rows.map((r) =>
        db
          .prepare('INSERT INTO mcp_calls (ts, rpc, tool, args, client, status, ua, country, asn, as_org) VALUES (?,?,?,?,?,?,?,?,?,?)')
          .bind(ts, r.rpc, r.tool, r.args, r.client, status, ua, cf.country ?? null, cf.asn ?? null, cf.asOrganization ?? null)
      )
    );
  } catch {
    // Logging must never break a call.
  }
}

export const MCP_PATH = '/mcp';

const CORS_HEADERS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, mcp-session-id, mcp-protocol-version, last-event-id',
  'access-control-expose-headers': 'mcp-session-id, mcp-protocol-version',
  'access-control-max-age': '86400'
};

function withCors(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders }
  });
}

export interface HandlerOptions {
  /** Override the feed loader (tests inject a fixture). */
  loadInventory?: InventoryLoader;
  /** Override the curation loader (tests inject a fixture; null disables). */
  loadCuration?: CurationLoader | null;
}

/** Build the Worker's fetch handler. Exported so tests can run it in-process. */
export function createHandler(opts: HandlerOptions = {}) {
  return async (request: Request, env: Env, ctx?: WaitCtx): Promise<Response> => {
    const url = new URL(request.url);
    const siteUrl = env.SITE_URL || 'https://shopbestest.com';
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }));

    if (path === MCP_PATH) {
      // Stateless server: there are no server-initiated messages, so a standalone GET stream
      // has nothing to carry. The spec allows 405 here; it also keeps idle SSE connections
      // from pinning Worker invocations.
      if (request.method !== 'POST') {
        return withCors(json({ error: 'method not allowed', hint: 'POST JSON-RPC to this endpoint' }, 405, { allow: 'POST, OPTIONS' }));
      }
      if (env.LIMITER) {
        const ip = request.headers.get('cf-connecting-ip') || 'unknown';
        const ok = await env.LIMITER.limit({ key: ip }).then((r) => r.success).catch(() => true);
        if (!ok) return withCors(json({ error: 'rate limited', hint: 'Too many requests; try again in a minute.' }, 429, { 'retry-after': '60' }));
      }
      let logBody: unknown = null;
      if (env.CALL_LOG && ctx) {
        try {
          logBody = await request.clone().json();
        } catch {
          logBody = null;
        }
      }
      const loadInventory = opts.loadInventory ?? createInventoryLoader(env);
      // Stateless: a fresh server + transport per request. The Worker holds no session
      // state, so any edge location can answer any request.
      const loadCuration =
        opts.loadCuration === null ? undefined : opts.loadCuration ?? (opts.loadInventory ? undefined : createCurationLoader(env));
      const server = createMcpServer({
        loadInventory,
        loadCuration,
        siteUrl,
        linkTag: linkTagFor(request.headers.get('user-agent')),
        inventoryAsOf: loadInventory.asOf
      });
      const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      await server.connect(transport);
      // handleRequest resolves as soon as the response stream is open; the JSON-RPC reply is
      // written to it afterwards, so the transport must not be closed here. Both objects are
      // per-request and are collected once the stream ends.
      const res = withCors(await transport.handleRequest(request));
      if (env.CALL_LOG && ctx && logBody) ctx.waitUntil(logCalls(env.CALL_LOG, request, logBody, res.status));
      return res;
    }

    if ((path === '/' && (request.headers.get('accept') || '').includes('text/html')) || path === '/docs') {
      return new Response(docsHtml(url.origin, siteUrl), {
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' }
      });
    }

    if (path === '/favicon.ico' || path === '/icon.png' || path === '/apple-touch-icon.png') {
      return Response.redirect(ICON_URL, 302);
    }

    if (path === '/' || path === '/health') {
      return withCors(
        json({
          name: 'bestest-mcp',
          status: 'ok',
          version: SERVER_VERSION,
          mcp_endpoint: `${url.origin}${MCP_PATH}`,
          transport: 'streamable-http',
          auth: 'none',
          tools: TOOL_NAMES,
          zip_table_size: zipCount(),
          site: siteUrl,
          note: 'Every car this server returns passed Bestest\'s screen.'
        })
      );
    }

    // OpenAI directory domain verification token (see README).
    if (path === '/.well-known/openai-apps-challenge') {
      const token = (env.OPENAI_APPS_CHALLENGE || '').trim();
      if (!token) return new Response('not configured', { status: 404, headers: { 'content-type': 'text/plain' } });
      return new Response(token, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    if (path === '/privacy' || path === '/terms') {
      return Response.redirect(`${siteUrl.replace(/\/$/, '')}${path}`, 302);
    }

    return withCors(json({ error: 'not found', mcp_endpoint: `${url.origin}${MCP_PATH}` }, 404));
  };
}

