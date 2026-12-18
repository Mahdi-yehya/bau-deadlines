import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { brand, space } from '../theme';
import { AppText } from './AppText';
import { N_HIDDEN, NoodleN } from './NoodleN';

/**
 * Branded loading screen: the noodly n draws itself, holds, then slurps away
 * along its own path, on a loop. Used while BAU's page opens and while signing in.
 */
export function NoodleLoader({ label }: { label: string }) {
  const reduceMotion = useReducedMotion();
  const dash = useSharedValue(reduceMotion ? 0 : N_HIDDEN);
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      // No drawing: a slow, gentle fade so it still reads as "working".
      pulse.value = withRepeat(withTiming(0.55, { duration: 900 }), -1, true);
      return () => cancelAnimation(pulse);
    }
    const ease = Easing.bezier(0.65, 0, 0.35, 1);
    dash.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 900, easing: ease }), // draw in
        withDelay(300, withTiming(-N_HIDDEN, { duration: 750, easing: ease })), // slurp out from the start
        withDelay(150, withTiming(N_HIDDEN, { duration: 0 })), // reset while invisible
      ),
      -1,
    );
    return () => cancelAnimation(dash);
  }, [dash, pulse, reduceMotion]);

  const fade = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={styles.wrap} accessible accessibilityRole="progressbar" accessibilityLabel={label}>
      <Animated.View style={fade}>
        <NoodleN size={72} color={brand.ink} dashOffset={dash} />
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
