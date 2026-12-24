# noodle-ai

The server behind "Ask noodle" and "Read announcements": a Cloudflare Worker that holds the Anthropic API key and
answers with Claude Haiku 5.5. Live at https://noodle-ai.mahdiyehya234.workers.dev

## Switch it on (once)

Create an API key at https://platform.claude.com (Settings > API keys), then run this and
paste the key when asked. It goes straight to Cloudflare, never into the app or git:

    cd server && npx wrangler secret put ANTHROPIC_API_KEY

Then set a monthly spend limit in the Claude Console (Settings > Limits).

## Safety limits

- Only signed-in BAU students: the app's Moodle token is checked with BAU Moodle, then forgotten.
- 6 questions a minute and 40 a day per student (`DAILY_LIMIT` in wrangler.jsonc).
- Reading announcements (`/read`): 6 requests a minute, and 30 announcements a day per student that nobody's app sent before. The result is kept 14 days and shared, the text never is.
- Answers use at most 1,500 tokens.

## Change and deploy

    npm test && npx tsc --noEmit && npm run deploy

`curl https://noodle-ai.mahdiyehya234.workers.dev/health` shows `"configured": true` once the key is set.
