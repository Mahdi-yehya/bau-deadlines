import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEMO } from '../config';

// The demo: noodle with made-up courses, for anyone without a BAU login (like app store reviewers).
// Development builds can also start in one with EXPO_PUBLIC_DEMO (src/config.ts).

export type DemoKind = NonNullable<typeof DEMO>;

/** Stands in for a Moodle token. Anything that would send it to a server must stop instead. */
export const DEMO_TOKEN = 'demo';

// Remembers the demo between app starts. Leaving it clears all of AsyncStorage, this too.
const KEY = 'noodle.demo';
let on = false;

/** Which demo is running, or null for a real account. */
export const demoKind = (): DemoKind | null => DEMO ?? (on ? 'list' : null);

/** On launch: was the demo left open? */
export async function resumeDemo(): Promise<boolean> {
  on = (await AsyncStorage.getItem(KEY).catch(() => null)) === '1';
  return on;
}

export async function beginDemo(): Promise<void> {
  on = true;
  await AsyncStorage.setItem(KEY, '1').catch(() => {});
}

export function endDemo(): void {
  on = false;
}
