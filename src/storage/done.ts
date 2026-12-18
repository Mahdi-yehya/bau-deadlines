import AsyncStorage from '@react-native-async-storage/async-storage';

// Which deadlines you ticked off. Stored on this phone only: Moodle has no student
// "done" switch for assignments, so this never reaches Moodle.
const DONE_KEY = 'noodle.done';

export async function loadDone(): Promise<Set<string>> {
  try {
    const raw = await AsyncStorage.getItem(DONE_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export async function saveDone(keys: Set<string>): Promise<void> {
  await AsyncStorage.setItem(DONE_KEY, JSON.stringify([...keys]));
}
