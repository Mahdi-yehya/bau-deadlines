import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../theme';
import { N_PATH } from './NoodleN';

type Props = {
  size?: number;
  color: string;
  /** The noodly n. On dark backgrounds it can take the brand yellow. */
  noodleColor?: string;
};

// Unbounded's proportions, as a share of the font size (measured in the browser).
const O_TOP = 0.593; // top of "o" above the baseline
const O_OVERSHOOT = 0.018; // round letters dip this far below the baseline; the n's round feet do too
const BASELINE_FROM_BOTTOM = 0.2; // with lineHeight 1.15: gap between the baseline and the bottom of the text box

// In the wordmark the n is drawn heavier than in the icon, to match Unbounded Black
// (its "o" has 0.26 vertical and 0.19 horizontal strokes), in the logo's own units:
const N_STROKE = 290;
const N_TOP = 297 - N_STROKE / 2; // top of the arch
const N_FEET = 778 + N_STROKE / 2; // bottom of the left foot: sits on the baseline
const N_VIEWBOX = { x: 160, y: 150, w: 740, h: 1010 }; // room for the thick stroke and the tail

/** "noodle", always lowercase. The first letter is the drawn noodly n; its tail hangs below the line. */
export function Wordmark({ size = 30, color, noodleColor }: Props) {
  const text = { fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.15, letterSpacing: -size * 0.035, color };
  // Scale the n so its arch-to-feet height matches the "o" next to it.
  const k = ((O_TOP + O_OVERSHOOT) * size) / (N_FEET - N_TOP);
  const belowBaseline = (N_VIEWBOX.y + N_VIEWBOX.h - N_FEET) * k;

  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="noodle">
      <Svg
        width={N_VIEWBOX.w * k}
        height={N_VIEWBOX.h * k}
        viewBox={`${N_VIEWBOX.x} ${N_VIEWBOX.y} ${N_VIEWBOX.w} ${N_VIEWBOX.h}`}
        // Pull the svg down so the feet sit on the text baseline and the tail hangs below it.
        style={{ marginBottom: size * (BASELINE_FROM_BOTTOM - O_OVERSHOOT) - belowBaseline, marginEnd: size * 0.02, overflow: 'visible' }}
      >
        <Path
          d={N_PATH}
          fill="none"
          stroke={noodleColor ?? color}
          strokeWidth={N_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={text}>oodle</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // The word stays left-to-right in Arabic too, like any logo (layout direction is a native-only style).
  row: { flexDirection: 'row', alignItems: 'flex-end', ...(Platform.OS !== 'web' ? { direction: 'ltr' as const } : {}) },
});
