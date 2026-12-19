import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { strings } from '../../data/en/strings';
import type { PlanCourse } from '../../plan/types';
import { minTap, radius, space, useColors } from '../../theme';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';

type Props = {
  course: PlanCourse;
  /** Under the title: why it's locked, or what it depends on. */
  note?: string;
  /** Read out before the note, e.g. "Passed". */
  statusLabel?: string;
  leading?: ReactNode;
  /** A button of its own, e.g. add or remove. */
  trailing?: ReactNode;
  onPress: () => void;
  strong?: boolean;
};

/** One course of the plan: code, title, credits. Tap for its prerequisites. */
export function CourseRow({ course, note, statusLabel, leading, trailing, onPress, strong }: Props) {
  const c = useColors();
  const t = strings.plan;
  const credits = course.credits ? t.next.credits(course.credits) : t.noCredits;
  return (
    <View style={[styles.row, { backgroundColor: strong ? c.surface : undefined, borderColor: strong ? c.line : c.skeleton }]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={[`${course.code}, ${course.title}`, credits, statusLabel, note].filter(Boolean).join('. ')}
        onPress={onPress}
        pressedScale={0.98}
        style={styles.main}
      >
        {leading}
        <View style={styles.text}>
          <AppText variant="label" tone="muted">
            {`${course.code} · ${credits}`}
          </AppText>
          <AppText variant="bodyStrong">{course.title}</AppText>
          {note ? (
            <AppText variant="small" tone="muted">
              {note}
            </AppText>
          ) : null}
        </View>
      </PressableScale>
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: radius.tile, paddingEnd: space.xxs },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: minTap + space.lg, paddingVertical: space.sm, paddingHorizontal: space.md },
  text: { flex: 1, gap: 2 },
});
