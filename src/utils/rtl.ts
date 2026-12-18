import { I18nManager, type ViewStyle } from 'react-native';

/** Mirrors directional icons (arrows, chevrons) when the app runs right-to-left, e.g. in Arabic. */
export function useRtlIcon(): ViewStyle | undefined {
  return I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined;
}
