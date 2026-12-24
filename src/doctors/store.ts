import { useEffect, useSyncExternalStore } from 'react';
import { AI_URL } from '../ai/client';
import { demoKind } from '../demo/mode';
import { requestPermission, syncReminders } from '../reminders/notifications';
import { emptyDoctors, POSTS_AT_ONCE, postsToRead, saveReading, setStatus, tidy, toRequest, type DoctorItem, type DoctorsState, type FullPost } from './doctors';
import { loadDoctors, saveDoctors } from './storage';

// Sends new announcements to noodle's server once the student has switched that on, and keeps
// what comes back on this phone.

type Snapshot = DoctorsState & { loaded: boolean };
let snapshot: Snapshot = { ...emptyDoctors, loaded: false };
let loading: Promise<void> | null = null;
let generation = 0; // bumped by logout, so a late answer can't be saved after the wipe
const listeners = new Set<() => void>();

function set(next: Snapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

function ensureLoaded(): Promise<void> {
  loading ??= (async () => {
    const gen = generation;
    const saved = await loadDoctors();
    if (gen === generation) set({ ...saved, loaded: true });
  })();
  return loading;
}

async function update(change: (s: DoctorsState) => DoctorsState) {
  await ensureLoaded();
  const { on, asked, posts } = change(snapshot);
  set({ on, asked, posts, loaded: true });
  await saveDoctors({ on, asked, posts }).catch(() => {});
}

/** The student's yes or no. Turning it off stops sending; what was already found stays. */
export async function setReading(on: boolean) {
  await update((s) => ({ ...s, on, asked: true }));
  if (!demoKind()) return;
  loading = null; // the demo's samples come and go with the switch
  await ensureLoaded();
}

export async function announcementsAsked(): Promise<boolean> {
  await ensureLoaded();
  return snapshot.asked;
}

async function choose(id: string, status: DoctorItem['status']) {
  await update((s) => setStatus(s, id, status));
  await syncReminders();
}

/** False when notifications aren't allowed: then nothing is added. */
export async function addReminder(id: string): Promise<boolean> {
  if (!(await requestPermission()).granted) return false;
  await choose(id, 'added');
  return true;
}
export const removeReminder = (id: string) => choose(id, 'new');
export const hideNote = (id: string) => choose(id, 'hidden');
export const restoreNote = (id: string, status: DoctorItem['status']) => choose(id, status);

let reading: Promise<void> = Promise.resolve();

/** Reads whatever is new in these announcements, if the student switched that on. Never throws. */
export function readAnnouncements(token: string, posts: FullPost[]): Promise<void> {
  reading = reading.then(() => read(token, posts)).catch(() => {}); // failed: the next check tries again
  return reading;
}

async function read(token: string, posts: FullPost[]) {
  if (demoKind()) return; // nothing leaves the phone in the demo
  await ensureLoaded();
  const gen = generation;
  const list = snapshot.on ? postsToRead(snapshot, posts, Date.now()) : [];
  for (let i = 0; i < list.length; i += POSTS_AT_ONCE) {
    if (gen !== generation || !snapshot.on) return; // logged out or switched off meanwhile
    const batch = list.slice(i, i + POSTS_AT_ONCE);
    const res = await fetch(`${AI_URL}/read`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(toRequest(batch)),
    });
    if (!res.ok) return;
    const data = (await res.json()) as { posts?: { id: number; items: unknown }[] };
    if (gen !== generation || !snapshot.on) return;
    await update((s) =>
      tidy(
        batch.reduce((acc, r) => {
          const answer = data.posts?.find((p) => p.id === r.post.id);
          return answer ? saveReading(acc, r, answer.items) : acc;
        }, s),
        Date.now(),
      ),
    );
  }
}

/** For the background check: wait until the reading it started is finished. */
export const readingDone = () => reading;

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useDoctors(): Snapshot {
  useEffect(() => void ensureLoaded(), []);
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}

/** Part of "Log out and delete my data" (the saved copy goes with AsyncStorage.clear). */
export function forgetDoctors() {
  generation++;
  loading = null;
  set({ ...emptyDoctors, loaded: false });
}
