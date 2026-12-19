import { createContext, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { brand, space } from '../theme';
import { N_HIDDEN, NoodleN } from './NoodleN';
import { Wordmark } from './Wordmark';

/** True while the intro covers the app, so things worth seeing can wait for it. */
export const IntroPlaying = createContext(false);

/** Total length of the intro, in ms. */
export const INTRO_MS = 2800;

/**
 * Opening motion graphic, shown once each time the app starts (about 2.8 s):
 *  0.15–1.35 s  the noodly n draws itself, like a noodle being piped out
 *  1.35–1.9 s   it squashes and springs back, like a wobbly noodle
 *  1.3–1.9 s    the "noodle" wordmark rises in underneath
 *  2.25–2.8 s   the n grows a little and the yellow screen fades into the app
 * With Reduce Motion on, it simply shows the logo and fades out sooner.
 */
export function IntroAnimation({ onDone }: { onDone: () => void }) {
  const reduceMotion = useReducedMotion();
  const dash = useSharedValue(reduceMotion ? 0 : N_HIDDEN);
  const squash = useSharedValue(1);
  const wordmark = useSharedValue(reduceMotion ? 1 : 0);
  const exit = useSharedValue(0);

  useEffect(() => {
    const finish = (done?: boolean) => {
      'worklet';
      if (done) runOnJS(onDone)();
    };

    if (reduceMotion) {
      exit.value = withDelay(1000, withTiming(1, { duration: 300 }, finish));
      return;
    }

    dash.value = withDelay(150, withTiming(0, { duration: 1200, easing: Easing.bezier(0.65, 0, 0.35, 1) }));
    squash.value = withDelay(
      1350,
      withSequence(
        withTiming(0.88, { duration: 140, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 7, stiffness: 260, mass: 0.7 }),
      ),
    );
    wordmark.value = withDelay(1300, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    exit.value = withDelay(2250, withTiming(1, { duration: 550, easing: Easing.in(Easing.cubic) }, finish));
  }, [reduceMotion, dash, squash, wordmark, exit, onDone]);

  const screenStyle = useAnimatedStyle(() => ({ opacity: 1 - exit.value }));
  const nStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (1 - squash.value) * 40 }, // squash from the feet, like it's landing
      { scaleY: squash.value },
      { scaleX: 2 - squash.value },
      { scale: 1 + exit.value * 0.18 },
    ],
  }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: wordmark.value * (1 - exit.value),
    transform: [{ translateY: (1 - wordmark.value) * 16 }],
  }));

  return (
    <Animated.View style={[styles.screen, screenStyle]} accessible accessibilityLabel="noodle" pointerEvents="none">
      <View style={styles.center}>
        <Animated.View style={nStyle}>
          <NoodleN size={112} color={brand.ink} dashOffset={dash} />
        </Animated.View>
        <Animated.View style={wordStyle}>
          <Wordmark size={34} color={brand.ink} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: brand.noodle,
    zIndex: 10,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
});
