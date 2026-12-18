# noodle-ai

The server behind "Ask noodle": a Cloudflare Worker that holds the Anthropic API key and
answers with Claude Haiku 5.5. Live at https://noodle-ai.mahdiyehya234.workers.dev

## Switch it on (once)

Create an API key at https://platform.claude.com (Settings > API keys), then run this and
paste the key when asked. It goes straight to Cloudflare, never into the app or git:

    cd server && npx wrangler secret put ANTHROPIC_API_KEY

Then set a monthly spend limit in the Claude Console (Settings > Limits).

## Safety limits

- Only signed-in BAU students: the app's Moodle token is checked with BAU Moodle, then forgotten.
- 6 questions a minute and 40 a day per student (`DAILY_LIMIT` in wrangler.jsonc).
- Answers use at most 1,500 tokens.

## Change and deploy

    npm test && npx tsc --noEmit && npm run deploy

`curl https://noodle-ai.mahdiyehya234.workers.dev/health` shows `"configured": true` once the key is set.
