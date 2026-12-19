// Recent chats with noodle: what's kept, and what part of a chat is sent with the next question.
// Pure logic, so it can be unit-tested.

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export type SavedMessage = ChatMessage & { at: number };
export type Chat = { id: string; title: string; at: number /* last message */; messages: SavedMessage[] };

export const MAX_CHATS = 30;
const MAX_MESSAGES = 60; // per chat, when saved
const MAX_CHARS = 400_000; // all chats together: Android can't read back a much bigger entry
const MAX_SENT = 15; // the server takes at most 16
const TITLE_CHARS = 120;

/** Adds a message, newest chat first. A question can start a chat; an answer to a deleted one is dropped. */
export function addMessage(chats: Chat[], id: string, message: SavedMessage): Chat[] {
  const chat = chats.find((c) => c.id === id);
  if (!chat && message.role === 'assistant') return chats;
  const next: Chat = chat
    ? { ...chat, at: message.at, messages: [...chat.messages, message] }
    : { id, title: message.content.replace(/\s+/g, ' ').trim().slice(0, TITLE_CHARS), at: message.at, messages: [message] };
  return [next, ...chats.filter((c) => c.id !== id)].slice(0, MAX_CHATS);
}

/** Puts a deleted chat back where it was. */
export function restoreChat(chats: Chat[], chat: Chat): Chat[] {
  return [...chats.filter((c) => c.id !== chat.id), chat].sort((a, b) => b.at - a.at).slice(0, MAX_CHATS);
}

/** What goes on the phone: the newest chats that fit, long ones cut to their latest messages. */
export function forSaving(chats: Chat[]): Chat[] {
  let room = MAX_CHARS;
  const kept: Chat[] = [];
  for (const c of chats.slice(0, MAX_CHATS)) {
    const chat = { ...c, messages: c.messages.slice(-MAX_MESSAGES) };
    room -= JSON.stringify(chat).length;
    if (room < 0 && kept.length) break;
    kept.push(chat);
  }
  return kept;
}

/** Reads saved chats back, leaving out anything damaged. */
export function readChats(raw: string | null): Chat[] {
  if (!raw) return [];
  try {
    const saved: unknown = JSON.parse(raw);
    return Array.isArray(saved) ? saved.filter(isChat).sort((a, b) => b.at - a.at) : [];
  } catch {
    return [];
  }
}

function isChat(x: unknown): x is Chat {
  const c = x as Partial<Chat> | null;
  return (
    !!c && typeof c.id === 'string' && typeof c.title === 'string' && typeof c.at === 'number' && Array.isArray(c.messages) && c.messages.length > 0 &&
    c.messages.every((m) => !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && typeof m.at === 'number')
  );
}

/**
 * The latest turns, starting and ending with a question. The server refuses two questions in
 * a row, so one that never got an answer is left out once another follows it.
 */
export function toSend(messages: SavedMessage[]): SavedMessage[] {
  const turns = messages.filter((m, i) => m.role !== 'user' || messages[i + 1]?.role !== 'user').slice(-MAX_SENT);
  return turns[0]?.role === 'assistant' ? turns.slice(1) : turns;
}

const startOfDay = (ms: number) => {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** When continuing a chat from another day, tells the AI that "tomorrow" back then isn't tomorrow now. */
export function oldChatNote(sent: SavedMessage[], now: number): string {
  const first = sent[0];
  if (!first || startOfDay(first.at) >= startOfDay(now)) return '';
  return `Note: this chat started on an earlier day (${new Date(first.at).toDateString()}). Words like "today" and "tomorrow" in its older messages mean the day they were written, and the data in them may be out of date. Use only the data below for dates.`;
}

export type DayWords = { today: string; yesterday: string; months: readonly string[] };

/** "Today", "Yesterday" or "14 Dec", with the year when it isn't this one. */
export function chatDay(at: number, now: number, w: DayWords): string {
  const days = Math.round((startOfDay(now) - startOfDay(at)) / 86400_000);
  if (days <= 0) return w.today;
  if (days === 1) return w.yesterday;
  const d = new Date(at);
  const year = d.getFullYear() === new Date(now).getFullYear() ? '' : ` ${d.getFullYear()}`;
  return `${d.getDate()} ${w.months[d.getMonth()]}${year}`;
}
