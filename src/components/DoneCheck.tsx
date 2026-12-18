import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { minTap, motion, useColors } from '../theme';
import { PressableScale } from './PressableScale';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const TICK_LENGTH = 22;

type Props = { checked: boolean; onPress: () => void; label: string };

/** The round "mark as done" button. When checked, the circle fills and the tick draws itself. */
export function DoneCheck({ checked, onPress, label }: Props) {
  const c = useColors();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(checked ? 1 : 0);
  const pop = useSharedValue(1);

  useEffect(() => {
    const to = checked ? 1 : 0;
    if (reduceMotion) {
      progress.value = to;
      return;
    }
    progress.value = withTiming(to, { duration: motion.enter, easing: Easing.out(Easing.cubic) });
    if (checked) pop.value = withSequence(withTiming(1.18, { duration: 140 }), withSpring(1, motion.spring));
  }, [checked, progress, pop, reduceMotion]);

  const tickProps = useAnimatedProps(() => ({ strokeDashoffset: TICK_LENGTH * (1 - progress.value) }));
  const fillProps = useAnimatedProps(() => ({ fillOpacity: progress.value }));
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <PressableScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      haptics="none"
      pressedScale={0.88}
      onPress={onPress}
      style={styles.hit}
    >
      <Animated.View style={popStyle}>
        <Svg width={32} height={32} viewBox="0 0 32 32">
          <AnimatedCircle cx={16} cy={16} r={14} stroke={c.text} strokeWidth={2.5} fill={c.text} animatedProps={fillProps} />
          <AnimatedPath
            d="M9.5 16.5 L14 21 L22.5 11.5"
            fill="none"
            stroke={c.surface}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={TICK_LENGTH}
            animatedProps={tickProps}
          />
        </Svg>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  hit: { width: minTap, height: minTap, alignItems: 'center', justifyContent: 'center', marginEnd: -8, marginTop: -8 },
});
