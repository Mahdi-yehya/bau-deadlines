import { useEffect } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { border, radius, space, useColors } from '../theme';

/** A grey placeholder block that gently pulses while content loads. */
export function SkeletonBlock({ width, height, rounded = 8 }: { width: DimensionValue; height: number; rounded?: number }) {
  const c = useColors();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(withTiming(0.45, { duration: 750 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width, height, borderRadius: rounded, backgroundColor: c.skeleton }, style]} />;
}

/** The shape of a deadline card, used while deadlines load. */
export function SkeletonCard({ hero }: { hero?: boolean }) {
  const c = useColors();
  return (
    <View style={[styles.card, { borderColor: c.skeleton, backgroundColor: c.surface }]}>
      <SkeletonBlock width="45%" height={12} />
      <SkeletonBlock width="80%" height={hero ? 24 : 18} />
      <SkeletonBlock width="55%" height={14} />
      {hero && (
        <View style={styles.heroRow}>
          <SkeletonBlock width={96} height={14} />
          <SkeletonBlock width={150} height={48} rounded={radius.button} />
        </View>
      )}
    </View>
  );
}

/** The whole home screen's loading state: no spinners. */
export function DeadlinesSkeleton() {
  return (
    <View style={styles.wrap} accessibilityLabel="Loading your deadlines" accessible>
      <SkeletonBlock width={190} height={30} />
      <SkeletonCard hero />
      <SkeletonBlock width={140} height={22} />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.lg, paddingTop: space.md },
  card: { borderWidth: border.card, borderRadius: radius.card, padding: space.lg - 2, gap: space.sm },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.xxs },
});
