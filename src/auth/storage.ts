import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// The token is the only secret this app stores. No password, ever.
const TOKEN_KEY = 'moodle_token';

export function saveToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function loadToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

/**
 * "Log out and delete my data": the token, plus everything else noodle saved
 * (done list, and later cached deadlines and reminder settings).
 * Add any new kind of storage here so nothing is left behind.
 */
export async function deleteAllData(): Promise<void> {
  // The browser preview has no secure storage, so never a token either.
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.clear();
}
