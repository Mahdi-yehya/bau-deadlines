import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ReminderPrefs } from './plan';

// Reminder settings, on this phone only. Cleared by "Log out and delete my data" (AsyncStorage.clear).
const KEY = 'noodle.reminders';

export type StoredReminderPrefs = ReminderPrefs & {
  /** The "turn on reminders" screen after first login has been shown. */
  introSeen: boolean;
  /** One alert when the background check finds new material. */
  newMaterial: boolean;
  /** Its own alert when doctors post grades (on even if new-material alerts are off). */
  grades: boolean;
};

export const defaultPrefs: StoredReminderPrefs = { dayBefore: true, dueDay: true, threeHours: true, introSeen: false, newMaterial: true, grades: true };

export async function loadPrefs(): Promise<StoredReminderPrefs> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...defaultPrefs, ...JSON.parse(raw) } : defaultPrefs;
  } catch {
    return defaultPrefs;
  }
}

export async function savePrefs(change: Partial<StoredReminderPrefs>): Promise<StoredReminderPrefs> {
  const next = { ...(await loadPrefs()), ...change };
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
