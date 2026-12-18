import * as SecureStore from 'expo-secure-store';

// The token is the only thing this app stores. No password, ever.
const TOKEN_KEY = 'moodle_token';

export function saveToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function loadToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/**
 * "Log out and delete my data". Add every new stored item here as the app grows
 * (cached deadlines, scheduled reminders, settings), so nothing is left behind.
 */
export async function deleteAllData(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
