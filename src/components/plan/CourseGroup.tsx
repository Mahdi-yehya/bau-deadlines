import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import type { Count } from '../../plan/rules';
import type { GroupId, PlanCourse } from '../../plan/types';
import { border, motion, radius, space, useColors } from '../../theme';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';

type Props = { id: GroupId | 'elective'; count: Count; courses: PlanCourse[]; row: (course: PlanCourse) => ReactNode };

/** One of BAU's lists to choose from. Closed until you tap it, because some have over 40 courses. */
export function CourseGroup({ id, count, courses, row }: Props) {
  const t = strings.plan;
  const c = useColors();
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  const status = t.groupCount(count.passed, count.taking, count.total);
  const areaOf = (x: PlanCourse) => x.area ?? x.track;
  const areas = [...new Set(courses.map(areaOf))];

  return (
    <View style={styles.wrap}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${t.groups[id]}. ${status}`}
        onPress={() => setOpen(!open)}
        pressedScale={0.98}
        style={[styles.header, { backgroundColor: c.surface, borderColor: c.line }]}
      >
        <View style={styles.text}>
          <AppText variant="bodyStrong">{t.groups[id]}</AppText>
          <AppText variant="small" tone="muted">
            {status}
          </AppText>
        </View>
        <Chevron size={22} color={c.text} strokeWidth={2.25} />
      </PressableScale>
      {open && (
        <Animated.View entering={FadeIn.duration(motion.base)} style={styles.body}>
          <AppText variant="body" tone="muted">
            {t.groupBody[id]}
          </AppText>
          {areas.map((area) => (
            <View key={area ?? 'none'} style={styles.area}>
              {areas.length > 1 && (
                <AppText variant="label" tone="muted" accessibilityRole="header">
                  {area ? t.areas[area] : t.noArea}
                </AppText>
              )}
              {courses.filter((x) => areaOf(x) === area).map(row)}
            </View>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md, paddingHorizontal: space.md, borderWidth: border.card, borderRadius: radius.tile },
  text: { flex: 1, gap: 2 },
  body: { gap: space.lg, paddingBottom: space.md },
  area: { gap: space.sm },
});
