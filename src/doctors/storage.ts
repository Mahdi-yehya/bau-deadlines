import AsyncStorage from '@react-native-async-storage/async-storage';
import { demoDoctors } from '../demo/data';
import { demoKind } from '../demo/mode';
import { emptyDoctors, type DoctorsState } from './doctors';

// Phone only; cleared by "Log out and delete my data" (AsyncStorage.clear). Separate from
// store.ts, so scheduling reminders can read it too.
const KEY = 'noodle.doctors';

export async function loadDoctors(): Promise<DoctorsState> {
  let saved = emptyDoctors;
  let first = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      saved = { ...emptyDoctors, ...JSON.parse(raw) };
      first = false;
    }
  } catch {
    // unreadable: start again
  }
  const demo = demoKind();
  // The demo's dates count from today, so only the choices made in it are kept.
  return demo ? demoDoctors(demo, first ? null : saved) : saved;
}

export async function saveDoctors(state: DoctorsState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
