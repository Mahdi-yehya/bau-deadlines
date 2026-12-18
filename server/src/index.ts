// noodle's AI server: a Cloudflare Worker between the app and Claude.
//
// Why it exists: the Anthropic API key must never be inside the app, where anyone could pull
// it out and spend the credit. The key lives here as a Worker secret (ANTHROPIC_API_KEY).
//
// Who may use it: only signed-in BAU students. The app sends its Moodle token; the Worker asks
// BAU Moodle who that is (core_webservice_get_site_info) and forgets the token straight after.
// Tokens are never stored or logged: only a one-way hash is kept in memory for 10 minutes,
// so a chat doesn't ask Moodle on every message.
//
// Spending limits: at most 6 questions a minute (RATE_LIMIT binding) and DAILY_LIMIT a day
// (USAGE KV binding, optional) per student. Set a monthly spend limit in the Claude Console too.

import Anthropic from '@anthropic-ai/sdk';
import { MAX_OUTPUT_TOKENS, MODEL, parseAskBody, systemBlocks } from './prompt';

type Env = {
  ANTHROPIC_API_KEY?: string;
  MOODLE_URL: string;
  DAILY_LIMIT: string;
  RATE_LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  USAGE?: KVNamespace;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const fail = (error: string, status: number) => json({ error }, status);

// --- Who is asking ---------------------------------------------------------------------------

const verified = new Map<string, { userId: number; until: number }>();

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The Moodle user id for this token, null if Moodle says it's not valid. Throws if Moodle can't be reached. */
async function moodleUser(env: Env, token: string): Promise<number | null> {
  const hash = await sha256(token);
  const hit = verified.get(hash);
  if (hit && hit.until > Date.now()) return hit.userId;

  const body = new URLSearchParams({ wstoken: token, wsfunction: 'core_webservice_get_site_info', moodlewsrestformat: 'json' });
  const res = await fetch(`${env.MOODLE_URL}/webservice/rest/server.php`, { method: 'POST', body });
  if (!res.ok) throw new Error(`moodle ${res.status}`);
  const data = (await res.json()) as { userid?: number; errorcode?: string };
  if (typeof data.userid !== 'number') return null;

  if (verified.size > 5000) verified.clear();
  verified.set(hash, { userId: data.userid, until: Date.now() + 10 * 60_000 });
  return data.userid;
}

// --- Daily limit -----------------------------------------------------------------------------

/** Counts today's questions for this student. False when they've used up the day. */
async function withinDailyLimit(env: Env, userId: number): Promise<boolean> {
  if (!env.USAGE) return true;
  const day = new Date().toISOString().slice(0, 10);
  const key = `${day}:${userId}`;
  const used = Number((await env.USAGE.get(key)) ?? 0);
  if (used >= Number(env.DAILY_LIMIT || 40)) return false;
  await env.USAGE.put(key, String(used + 1), { expirationTtl: 2 * 86400 });
  return true;
}

// --- The request -----------------------------------------------------------------------------

async function ask(request: Request, env: Env): Promise<Response> {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token || token.length > 128) return fail('signed_out', 401);

  let userId: number | null;
  try {
    userId = await moodleUser(env, token);
  } catch {
    return fail('moodle_unreachable', 503);
  }
  if (userId === null) return fail('signed_out', 401);
  if (!env.ANTHROPIC_API_KEY) return fail('not_configured', 503);

  if (env.RATE_LIMIT && !(await env.RATE_LIMIT.limit({ key: String(userId) })).success) return fail('too_fast', 429);

  let body;
  try {
    body = parseAskBody(await request.json());
  } catch {
    body = null;
  }
  if (!body) return fail('bad_request', 400);

  if (!(await withinDailyLimit(env, userId))) return fail('daily_limit', 429);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_OUTPUT_TOKENS,
      output_config: { effort: 'low' }, // a quick study helper; low keeps answers fast and cheap
      system: systemBlocks(body.context),
      messages: body.messages,
    });
    if (response.stop_reason === 'refusal') return json({ text: '', refused: true });
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    return json({ text, cut: response.stop_reason === 'max_tokens' });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return fail('busy', 429);
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return fail('not_configured', 503);
    if (e instanceof Anthropic.BadRequestError) {
      // Out of credit shows up as a 400 too: the student can't fix it, so it's "unavailable".
      console.error('anthropic 400', e.message);
      return fail('unavailable', 503);
    }
    if (e instanceof Anthropic.APIError) {
      console.error('anthropic', e.status);
      return fail('unavailable', 503);
    }
    console.error('ask failed');
    return fail('unavailable', 503);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') return json({ ok: true, configured: !!env.ANTHROPIC_API_KEY });
    if (url.pathname === '/ask' && request.method === 'POST') return ask(request, env);
    return fail('not_found', 404);
  },
};
