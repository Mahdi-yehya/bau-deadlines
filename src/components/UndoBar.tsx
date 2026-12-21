import { StyleSheet, View } from 'react-native';
import Animated, { FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { minTap, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';
import { useGutter } from '../hooks/useGutter';

type Props = { message: string; actionLabel: string; onAction: () => void };

/** A short bar at the bottom, within thumb reach, to undo the last action. */
export function UndoBar({ message, actionLabel, onAction }: Props) {
  const c = useColors();
  const g = useGutter();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={SlideInDown.springify().damping(18)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.wrap, { bottom: insets.bottom + space.md, start: g(space.md).paddingHorizontal, end: g(space.md).paddingHorizontal }]}
      accessibilityLiveRegion="polite"
    >
      <View style={[styles.bar, { backgroundColor: c.text }]}>
        <AppText variant="bodyStrong" style={{ color: c.background, flex: 1 }}>
          {message}
        </AppText>
        <PressableScale accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onAction} style={styles.action}>
          <AppText variant="button" style={{ color: c.background, textDecorationLine: 'underline' }}>
            {actionLabel}
          </AppText>
        </PressableScale>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', start: space.md, end: space.md },
  bar: {
    minHeight: 56,
    borderRadius: radius.card,
    paddingStart: space.lg,
    paddingEnd: space.xs,
    flexDirection: 'row',
    alignItems: 'center',
  },
  action: { minHeight: minTap, paddingHorizontal: space.md, justifyContent: 'center' },
});
