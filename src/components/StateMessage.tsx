import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { RefreshCw } from 'lucide-react-native';
import { brand, space, useColors, useIsDark } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  kind: 'empty' | 'error';
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Friendly empty state and clear error state, both with a drawn illustration. */
export function StateMessage({ kind, title, body, actionLabel, onAction }: Props) {
  return (
    <Animated.View entering={FadeIn.duration(320)} style={styles.wrap}>
      {kind === 'empty' ? <BowlIllustration /> : <TangleIllustration />}
      <View style={styles.text}>
        <AppText variant="section" style={styles.center} accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="body" tone="muted" style={styles.center}>
          {body}
        </AppText>
      </View>
      {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} variant="secondary" icon={RefreshCw} />}
    </Animated.View>
  );
}

/** A bowl, with the noodle "l" relaxing in it: nothing to do. */
function BowlIllustration() {
  const c = useColors();
  const dark = useIsDark();
  return (
    <Svg width={180} height={140} viewBox="0 0 180 140" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M68 70 C60 52 76 44 70 26 S60 4 68 -4" fill="none" stroke={brand.noodle} strokeWidth={14} strokeLinecap="round" />
      <Path d="M104 70 C112 54 98 46 106 30" fill="none" stroke={brand.noodle} strokeWidth={14} strokeLinecap="round" />
      <Path d="M126 8 L94 66 M146 14 L104 68" stroke={c.text} strokeWidth={6} strokeLinecap="round" />
      <Path d="M20 70 H160 C160 108 130 128 90 128 C50 128 20 108 20 70 Z" fill={dark ? brand.noodle : brand.ink} />
      <Ellipse cx={90} cy={70} rx={70} ry={7} fill={dark ? brand.ink : brand.noodle} opacity={dark ? 0.35 : 1} />
    </Svg>
  );
}

/** A tangled noodle: something went wrong. */
function TangleIllustration() {
  const c = useColors();
  return (
    <Svg width={180} height={120} viewBox="0 0 180 120" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path
        d="M20 96 C40 96 44 60 70 60 C100 60 96 100 120 96 C146 92 120 40 96 44 C72 48 84 84 110 76 C132 70 140 30 160 24"
        fill="none"
        stroke={brand.noodle}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M150 70 L168 88 M168 70 L150 88" stroke={c.text} strokeWidth={6} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.xl, paddingVertical: space.xxxl, paddingHorizontal: space.md },
  text: { gap: space.xs, alignItems: 'center' },
  center: { textAlign: 'center' },
});
