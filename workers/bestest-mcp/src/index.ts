// Cloudflare Worker entry.
import { createHandler, type Env } from './app.js';
import { pruneLogs } from './retention.js';

const handler = createHandler();

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext): Promise<Response> => handler(request, env, ctx),
  // Daily log cleanup (cron in wrangler.toml).
  scheduled: (_event: ScheduledController, env: Env, ctx: ExecutionContext): void => {
    if (env.CALL_LOG) ctx.waitUntil(pruneLogs(env.CALL_LOG));
  }
};
