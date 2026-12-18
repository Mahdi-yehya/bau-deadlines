import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COURSE_ICONS, guessIcon, type CourseIcon } from '../courses/identity';
import { pickCourseIcon } from '../courses/store';
import { strings } from '../data/en/strings';
import { border, brand, minTap, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { Button } from './Button';
import { ICONS } from './CourseArt';
import { PressableScale } from './PressableScale';

type Props = {
  course: { id: number; name: string } | null;
  current: CourseIcon | null;
  onClose: () => void;
};

/** Bottom sheet to choose a course's icon. Opens on a long press of a course. */
export function CourseIconPicker({ course, current, onClose }: Props) {
  const t = strings.courses.picker;
  const c = useColors();
  const insets = useSafeAreaInsets();
  const guess = course ? guessIcon(course.name) : null;

  const choose = async (icon: CourseIcon | null) => {
    if (!course) return;
    haptic.select();
    // Picking noodle's own guess is the same as no pick, so later name changes still count.
    await pickCourseIcon(course.id, icon === guess ? null : icon);
    onClose();
  };

  return (
    <Modal visible={course !== null} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t.close} />
      <View style={[styles.sheet, { backgroundColor: c.background, borderColor: c.line, paddingBottom: insets.bottom + space.lg }]}>
        <View style={[styles.grabber, { backgroundColor: c.skeleton }]} />
        <AppText variant="section" accessibilityRole="header" numberOfLines={2}>
          {course ? t.title(course.name) : ''}
        </AppText>
        <View style={styles.grid}>
          {COURSE_ICONS.map((key) => {
            const Icon = ICONS[key];
            const selected = key === current;
            return (
              <PressableScale
                key={key}
                haptics="none"
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={t.icon(key)}
                onPress={() => choose(key)}
                style={[
                  styles.cell,
                  { borderColor: selected ? c.line : c.skeleton, backgroundColor: selected ? brand.noodle : c.surface },
                ]}
              >
                <Icon size={24} color={selected ? brand.ink : c.text} strokeWidth={2.25} />
              </PressableScale>
            );
          })}
        </View>
        <View style={styles.actions}>
          <Button label={t.reset} variant="secondary" size="sm" onPress={() => choose(null)} />
          <Button label={t.close} variant="ghost" size="sm" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(23, 21, 28, 0.45)' }, // Ink, see-through
  sheet: {
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: border.card,
    borderBottomWidth: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    gap: space.lg,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'space-between' },
  cell: {
    width: minTap + 10,
    height: minTap + 10,
    borderRadius: radius.tile,
    borderWidth: border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
