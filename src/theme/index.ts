import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type Colors } from './tokens';

export * from './tokens';

/** Colours for the phone's current light/dark setting. */
export function useColors(): Colors {
  return useColorScheme() === 'dark' ? darkColors : lightColors;
}

export function useIsDark(): boolean {
  return useColorScheme() === 'dark';
}
