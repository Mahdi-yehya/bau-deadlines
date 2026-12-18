import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { brand, space } from '../theme';
import { AppText } from './AppText';

/**
 * Branded loading screen: the noodle "l" wobbling on yellow.
 * Used while BAU's page opens and while we finish signing in.
 */
export function NoodleLoader({ label }: { label: string }) {
  const reduceMotion = useReducedMotion();
  const tilt = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    tilt.value = withRepeat(
      withSequence(
        withTiming(8, { duration: 420, easing: Easing.inOut(Easing.quad) }),
        withTiming(-8, { duration: 420, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      true,
    );
    return () => cancelAnimation(tilt);
  }, [tilt, reduceMotion]);

  const wobble = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));

  return (
    <View style={styles.wrap} accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <Animated.View style={wobble}>
        <Svg width={44} height={118} viewBox="0 0 52 140">
          <Path d="M26 136 C19 112 33 96 26 72 S19 32 26 8" fill="none" stroke={brand.ink} strokeWidth={30} strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <AppText variant="bodyStrong" tone="onBrand">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: brand.noodle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xl,
  },
});
