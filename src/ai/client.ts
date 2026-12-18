// Talks to noodle's AI server (server/ in this repo), never to Anthropic directly: the API key
// lives on the server. The Moodle token is sent so the server can check you're a BAU student;
// the server doesn't keep it.

import { DEMO } from '../config';

/** The AI server's address. Set EXPO_PUBLIC_AI_URL to point at another one (e.g. wrangler dev). */
export const AI_URL = process.env.EXPO_PUBLIC_AI_URL ?? 'https://noodle-ai.mahdiyehya234.workers.dev';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export type AskError = 'offline' | 'signed_out' | 'too_fast' | 'daily_limit' | 'busy' | 'unavailable' | 'not_configured' | 'refused';

export class AskFailed extends Error {
  constructor(public reason: AskError) {
    super(reason);
  }
}

const KNOWN: AskError[] = ['signed_out', 'too_fast', 'daily_limit', 'busy', 'unavailable', 'not_configured'];

/** Sends the conversation (and the student's data) and returns noodle's answer. */
export async function askNoodle(token: string, context: string, messages: ChatMessage[]): Promise<string> {
  if (DEMO) return demoAnswer(messages[messages.length - 1].content);

  let res: Response;
  try {
    res = await fetch(`${AI_URL}/ask`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ context, messages }),
    });
  } catch {
    throw new AskFailed('offline');
  }
  const data = (await res.json().catch(() => ({}))) as { text?: string; refused?: boolean; error?: string };
  if (!res.ok) {
    const reason = KNOWN.find((k) => k === data.error) ?? (res.status === 401 ? 'signed_out' : 'unavailable');
    throw new AskFailed(reason);
  }
  if (data.refused) throw new AskFailed('refused');
  if (!data.text) throw new AskFailed('unavailable');
  return data.text;
}

// Development only: a fixed answer so the screen can be checked without the server.
async function demoAnswer(question: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 1200));
  if (/exam/i.test(question)) {
    return 'Your next exam is the General Physics final on Tuesday 22 Dec at 8:30 AM, from the announcement "Final Exam: Tuesday 22/12 at 8h30". Before that, the Calculus make-up is tomorrow at 12:00 PM.';
  }
  return [
    'Here’s a plan for the next few days:',
    '- Tonight: finish Assignment 6: Sound Waves (due tonight at midnight).',
    '- Saturday: 2 hours on Physics chapters 7 to 9, then the Calculus make-up at 12:00 PM.',
    '- Sunday: Lab report 4 before 8:00 AM, then review the optics exercises.',
    '- Monday: past papers for the Physics final, and Assignment 2 for Calculus (Monday night).',
    'The Physics final is Tuesday at 8:30 AM, so keep Monday evening light.',
  ].join('\n');
}
