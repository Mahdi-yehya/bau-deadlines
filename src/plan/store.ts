import { useEffect, useMemo, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMaterial } from '../material/store';
import { majorById } from './majors';
import { guessPassed, syncWithMoodle, withYourCredits } from './rules';
import { emptyPlan, type PlanState } from './types';

// Your major, the courses you passed and your choice for next semester. On this phone only;
// "Log out and delete my data" removes it with AsyncStorage.clear.
const KEY = 'noodle.plan';

let snapshot: { state: PlanState; loaded: boolean } = { state: emptyPlan, loaded: false };
let loading: Promise<void> | null = null;
let generation = 0; // bumped by logout, so a slow read can't bring old data back
const listeners = new Set<() => void>();

function set(state: PlanState, loaded: boolean) {
  snapshot = { state, loaded };
  listeners.forEach((l) => l());
}

function load() {
  loading ??= (async () => {
    const gen = generation;
    let saved: PlanState = emptyPlan;
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) saved = { ...emptyPlan, ...(JSON.parse(raw) as Partial<PlanState>) };
    } catch {
      // Nothing saved yet, or unreadable: start fresh.
    }
    if (gen === generation) set(saved, true);
  })();
  return loading;
}

export function updatePlan(change: (state: PlanState) => PlanState): void {
  if (!snapshot.loaded) return;
  const next = change(snapshot.state);
  if (next === snapshot.state) return;
  set(next, true);
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Your plan, kept in step with the courses you're in on Moodle. */
export function usePlan() {
  const { state, loaded } = useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
  const material = useMaterial();
  const major = useMemo(() => {
    const found = majorById(state.major);
    return found && withYourCredits(found, state);
  }, [state]);
  const [moodleNames, endedNames] = useMemo(() => {
    const names = (ended: boolean) => (material.loaded ? material.courses.filter((c) => !!c.ended === ended).map((c) => c.name) : []);
    return [names(false), names(true)];
  }, [material.loaded, material.courses]);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (loaded && major && (moodleNames.length || endedNames.length)) updatePlan((s) => guessPassed(major, syncWithMoodle(major, s, moodleNames), moodleNames, endedNames));
  }, [loaded, major, moodleNames, endedNames]);

  return { state, loaded, major, moodleNames };
}

/** Part of "Log out and delete my data" (the saved copy goes with AsyncStorage.clear). */
export function forgetPlan() {
  generation++;
  loading = null;
  set(emptyPlan, false);
}
