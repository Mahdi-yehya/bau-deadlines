import { useEffect, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COURSE_ICONS, type CourseIcon } from './identity';

// The icons you picked for your courses, on this phone only.
// "Log out and delete my data" removes them with AsyncStorage.clear.
const KEY = 'noodle.courseIcons';

type Picks = Record<number, CourseIcon>;

let picks: Picks = {};
let loaded = false;
const listeners = new Set<() => void>();

function set(next: Picks) {
  picks = next;
  listeners.forEach((l) => l());
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Picks) : {};
    // Keep only icons this version knows, in case an older one saved something else.
    set(Object.fromEntries(Object.entries(parsed).filter(([, v]) => (COURSE_ICONS as readonly string[]).includes(v))) as Picks);
  } catch {
    // Nothing saved yet, or unreadable: noodle's guesses are used.
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Your picked icons, by course id. */
export function useCourseIcons(): Picks {
  const state = useSyncExternalStore(subscribe, () => picks, () => picks);
  useEffect(() => {
    load();
  }, []);
  return state;
}

/** Pick an icon for a course, or pass null to go back to noodle's guess. */
export async function pickCourseIcon(courseId: number, icon: CourseIcon | null): Promise<void> {
  await load();
  const next = { ...picks };
  if (icon) next[courseId] = icon;
  else delete next[courseId];
  set(next);
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

/** Part of "Log out and delete my data" (the saved copy goes with AsyncStorage.clear). */
export function forgetCourseIcons() {
  loaded = false;
  set({});
}
