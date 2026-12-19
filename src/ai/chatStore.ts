import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addMessage, forSaving, oldChatNote, readChats, restoreChat, toSend, type Chat, type SavedMessage } from './chats';
import { askNoodle, AskFailed, type AskError } from './client';

// Your chats with noodle. On this phone only; "Log out and delete my data" removes them
// with AsyncStorage.clear. They live here and not on the screen, so an answer that arrives
// after you leave is still saved.
const KEY = 'noodle.chats';
const MAX_QUESTION = 2000;
const MAX_CONTEXT = 24_000; // the server refuses anything longer

type State = {
  loaded: boolean;
  chats: Chat[];
  /** The chat on screen; null is a new one. */
  openId: string | null;
  /** Messages it already had when opened: those are shown at once, later ones are typed out. */
  seen: number;
  waiting: readonly string[]; // ids of chats noodle is answering
  errors: Readonly<Record<string, AskError>>;
};

const empty: State = { loaded: false, chats: [], openId: null, seen: 0, waiting: [], errors: {} };

let state = empty;
let loading: Promise<void> | null = null;
let generation = 0; // bumped by logout, so a late answer can't bring old chats back
const listeners = new Set<() => void>();

function set(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
}

function setChats(chats: Chat[]) {
  set({ chats });
  AsyncStorage.setItem(KEY, JSON.stringify(forSaving(chats))).catch(() => {});
}

function load() {
  loading ??= (async () => {
    const gen = generation;
    const raw = await AsyncStorage.getItem(KEY).catch(() => null);
    if (gen === generation) set({ chats: readChats(raw), loaded: true });
  })();
}

const without = (errors: State['errors'], id: string) => Object.fromEntries(Object.entries(errors).filter(([k]) => k !== id));

async function answer(id: string, token: string, context: string) {
  const chat = state.chats.find((c) => c.id === id);
  if (!chat || state.waiting.includes(id)) return;
  const gen = generation;
  set({ waiting: [...state.waiting, id], errors: without(state.errors, id) });

  const turns = toSend(chat.messages);
  const note = oldChatNote(turns, Date.now());
  let failed: AskError | null = null;
  let text = '';
  try {
    text = await askNoodle(
      token,
      (note ? `${note}\n\n${context}` : context).slice(0, MAX_CONTEXT),
      turns.map(({ role, content }) => ({ role, content })),
    );
  } catch (e) {
    failed = e instanceof AskFailed ? e.reason : 'unavailable';
  }
  if (gen !== generation) return; // logged out meanwhile

  // Both at once, so the screen never shows "no answer" for a moment in between.
  const waiting = state.waiting.filter((w) => w !== id);
  if (failed) return set({ waiting, errors: { ...state.errors, [id]: failed } });
  state = { ...state, waiting };
  setChats(addMessage(state.chats, id, { role: 'assistant', content: text, at: Date.now() }));
}

/** Asks in the open chat, or starts one. */
export function askInChat(question: string, token: string, context: string) {
  const content = question.trim().slice(0, MAX_QUESTION);
  if (!content || !state.loaded || (state.openId && state.waiting.includes(state.openId))) return;
  const at = Date.now();
  const id = state.openId ?? String(at);
  if (!state.openId) state = { ...state, openId: id, seen: 0 };
  const message: SavedMessage = { role: 'user', content, at };
  setChats(addMessage(state.chats, id, message));
  answer(id, token, context);
}

/** Sends the open chat's last question again. */
export function retryChat(token: string, context: string) {
  if (state.openId) answer(state.openId, token, context);
}

export function openChat(id: string) {
  const chat = state.chats.find((c) => c.id === id);
  if (chat) set({ openId: id, seen: chat.messages.length });
}

export const startNewChat = () => set({ openId: null, seen: 0 });

/** Deletes a chat and returns it, for undo. */
export function deleteChat(id: string): Chat | undefined {
  const chat = state.chats.find((c) => c.id === id);
  if (!chat) return undefined;
  if (state.openId === id) startNewChat();
  set({ errors: without(state.errors, id) });
  setChats(state.chats.filter((c) => c.id !== id));
  return chat;
}

export const undoDeleteChat = (chat: Chat) => setChats(restoreChat(state.chats, chat));

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useChats(): State {
  useEffect(load, []);
  return useSyncExternalStore(subscribe, () => state, () => state);
}

/** Part of "Log out and delete my data" (the saved copy goes with AsyncStorage.clear). */
export function forgetChats() {
  generation++;
  loading = null;
  set(empty);
}
