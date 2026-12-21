import { useCallback } from 'react';
import { useWindowDimensions } from 'react-native';

/** The widest noodle's content gets, in points. Phones are narrower, so they never notice. */
export const maxContentWidth = 720;

/**
 * Side padding that keeps content in a readable column on iPad, while backgrounds still fill the screen.
 * gutter(space.lg) is space.lg on a phone, and space.lg plus the spare width on each side on an iPad.
 * Use it on full-screen pages only: a sheet is narrower than the window.
 */
export function useGutter() {
  const { width } = useWindowDimensions();
  const extra = Math.max(0, (width - maxContentWidth) / 2);
  return useCallback((base: number) => ({ paddingHorizontal: base + extra }), [extra]);
}
