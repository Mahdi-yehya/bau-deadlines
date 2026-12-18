import { StyleSheet } from 'react-native';
import { border, minTap, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Props = { label: string; selected: boolean; onPress: () => void };

/** One course in the filter row. Selected = filled with Ink. */
export function CourseChip({ label, selected, onPress }: Props) {
  const c = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      haptics="select"
      onPress={onPress}
      // Visually 40pt tall; the touch area reaches the 48pt minimum.
      hitSlop={{ top: (minTap - 40) / 2, bottom: (minTap - 40) / 2 }}
      style={[
        styles.base,
        { borderColor: selected ? c.chipActive : c.line },
        selected && { backgroundColor: c.chipActive },
      ]}
    >
      <AppText variant="bodyStrong" numberOfLines={1} style={{ color: selected ? c.onChipActive : c.text }}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 40,
    maxWidth: 220,
    paddingHorizontal: space.md,
    borderRadius: radius.chip,
    borderWidth: border.card,
    justifyContent: 'center',
  },
});
