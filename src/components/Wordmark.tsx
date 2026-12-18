import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../theme';

type Props = {
  size?: number;
  color: string;
  /** The wavy "l". On yellow and dark backgrounds it can take the brand yellow. */
  noodleColor?: string;
};

// The noodle "l" from the brand canvas (viewBox 0 0 52 140).
const NOODLE_L = 'M26 136 C19 112 33 96 26 72 S19 32 26 8';

/** "noodle", always lowercase. The "l" is the only drawn letter. */
export function Wordmark({ size = 30, color, noodleColor }: Props) {
  const text = { fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.15, letterSpacing: -size * 0.035, color };
  const lHeight = size * 0.83;
  const lWidth = size * 0.3;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="header"
      accessibilityLabel="noodle"
    >
      <Text style={text}>nood</Text>
      <Svg
        width={lWidth}
        height={lHeight}
        viewBox="0 0 52 140"
        style={{ marginHorizontal: size * 0.03, marginBottom: size * 0.2, overflow: 'visible' }}
      >
        <Path d={NOODLE_L} fill="none" stroke={noodleColor ?? color} strokeWidth={30} strokeLinecap="round" />
      </Svg>
      <Text style={text}>e</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // The word stays left-to-right in Arabic too, like any logo (layout direction is a native-only style).
  row: { flexDirection: 'row', alignItems: 'flex-end', ...(Platform.OS !== 'web' ? { direction: 'ltr' as const } : {}) },
});
