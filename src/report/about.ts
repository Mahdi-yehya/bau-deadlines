import { Platform } from 'react-native';
import Constants from 'expo-constants';

/** "1.0.0" */
export const appVersion = Constants.expoConfig?.version ?? '?';

/** "iOS 27.1", "Android 16": the system only, nothing that identifies the phone. */
export function phoneVersion(): string {
  if (Platform.OS === 'web') return 'Web';
  if (Platform.OS === 'ios') return `iOS ${Platform.Version}`;
  return `Android ${(Platform.constants as { Release?: string }).Release ?? Platform.Version}`;
}
