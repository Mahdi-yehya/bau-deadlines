import { useCallback, useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { demoMaterial } from '../demo/data';
import { demoKind } from '../demo/mode';
import { readAnnouncements } from '../doctors/store';
import { getSiteInfo } from '../moodle/api';
import { fetchCourseSnapshot } from '../moodle/material';
import { emptyMaterial, markRead, mergeSnapshot, type MaterialItem, type MaterialState } from './inbox';

// What noodle remembers about your courses. Phone only; cleared by "Log out and delete my data".
const KEY = 'noodle.material';

type Snapshot = MaterialState & {
  loaded: boolean;
  checking: boolean;
  failed: boolean;
  /** The first check happened in this app session: nothing can be "new" yet. */
  justStarted: boolean;
};

const initial: Snapshot = { ...emptyMaterial, loaded: false, checking: false, failed: false, justStarted: false };
let snapshot: Snapshot = initial;
const listeners = new Set<() => void>();

function set(change: Partial<Snapshot>) {
  snapshot = { ...snapshot, ...change };
  listeners.forEach((l) => l());
}

async function readSaved(): Promise<MaterialState> {
  const demo = demoKind();
  if (demo) return demoMaterial(demo);
  try {
    const raw = await AsyncStorage.getItem(KEY);
    // Spread over emptyMaterial, but keep seenPosts missing on phones saved before announcements.
    return raw ? { ...emptyMaterial, seenPosts: undefined, ...JSON.parse(raw) } : emptyMaterial;
  } catch {
    return emptyMaterial;
  }
}

async function write(state: MaterialState) {
  set(state);
  if (!demoKind()) await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

// Bumped by logout, so a check that was already running can't save anything afterwards.
let generation = 0;

let loading: Promise<void> | null = null;
function ensureLoaded() {
  loading ??= readSaved().then((s) => set({ ...s, loaded: true }));
  return loading;
}

// One check at a time (the app and the background check can overlap).
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

/**
 * Look at your courses and record what's new. Returns the items that just appeared.
 * Throws on network or token errors (the caller decides what to show).
 * `userId` is null when the app opened offline: then Moodle is asked who this is first.
 */
export function checkMaterial(token: string, userId: number | null): Promise<MaterialItem[]> {
  return serial(async () => {
    await ensureLoaded();
    if (demoKind()) return [];
    const gen = generation;
    set({ checking: true });
    try {
      const prev = await readSaved(); // the background check may have saved something newer
      const uid = userId ?? (await getSiteInfo(token)).userid;
      const { courses, modules, changedFiles, posts, unchecked } = await fetchCourseSnapshot(token, uid, prev.checkedAt);
      const { state, added } = mergeSnapshot(prev, modules, changedFiles, Date.now(), courses, posts, unchecked);
      if (gen !== generation) return []; // logged out meanwhile
      await write(state);
      // Not awaited: the list shouldn't wait for the AI. Does nothing unless it's switched on.
      void readAnnouncements(token, (posts ?? []).map((p) => ({ ...p, html: p.html ?? '' })));
      set({ failed: false, justStarted: snapshot.justStarted || prev.checkedAt === null });
      return added;
    } catch (e) {
      set({ failed: true });
      throw e;
    } finally {
      set({ checking: false });
    }
  });
}

export function markMaterialRead(keys?: string[]): Promise<void> {
  return serial(async () => {
    await ensureLoaded();
    await write(markRead(snapshot, keys));
  });
}

/** The New screen and the header badge read from here. */
export function useMaterial() {
  const state = useSyncExternalStore(
    useCallback((l: () => void) => {
      listeners.add(l);
      return () => listeners.delete(l);
    }, []),
    () => snapshot,
    () => snapshot,
  );
  useEffect(() => {
    ensureLoaded();
  }, []);
  return state;
}

/** Part of "Log out and delete my data" (the saved copy goes with AsyncStorage.clear). */
export function forgetMaterial() {
  generation++;
  loading = null;
  set(initial);
}
