import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Deadline } from '../moodle/deadlines';

// The last deadlines fetched from Moodle, so reminders can be rescheduled when you change
// a setting or tick something off without asking Moodle again. Phone only; cleared on logout.
const KEY = 'noodle.deadlines';

export async function loadCachedDeadlines(): Promise<Deadline[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Deadline[]) : [];
  } catch {
    return [];
  }
}

export async function saveCachedDeadlines(items: Deadline[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}
