import { useEffect } from 'react';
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
import { N_HIDDEN, NoodleN } from './NoodleN';

/**
 * The noodly n at work: it draws itself, holds, then slurps away along its own path, on a loop.
 * Used on the loading screen and while noodle AI thinks.
 */
export function NoodleWorking({ size, color }: { size: number; color: string }) {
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
    <Animated.View style={fade}>
      <NoodleN size={size} color={color} dashOffset={dash} />
    </Animated.View>
  );
}
