import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import type { Count } from '../../plan/rules';
import type { PlanCourse } from '../../plan/types';
import { border, motion, radius, space, useColors } from '../../theme';
import { AppText } from '../AppText';
import { IconButton } from '../IconButton';
import { PressableScale } from '../PressableScale';

type Props = {
  /** The list's name, when it isn't one of the shared lists. */
  name?: string;
  note?: string;
  id: string;
  count: Count;
  courses: PlanCourse[];
  row: (course: PlanCourse) => ReactNode;
  /** Set for lists BAU doesn't publish: the credits you counted, and how to change them. */
  byHand?: { credits: number; change: (by: 1 | -1) => void };
};

const shared = (texts: Record<string, string>, id: string): string | undefined => texts[id];

/** One of BAU's lists to choose from. Closed until you tap it, because some have over 40 courses. */
export function CourseGroup({ id, name, note, count, courses, row, byHand }: Props) {
  const t = strings.plan;
  const c = useColors();
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  const status = t.groupCount(count.passed, count.taking, count.total);
  const title = name ?? shared(t.groups, id) ?? id;
  const body = note ?? shared(t.groupBody, id) ?? t.groupBody.elective;
  const areaOf = (x: PlanCourse) => x.area ?? x.track;
  const areas = [...new Set(courses.map(areaOf))];

  return (
    <View style={styles.wrap}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}. ${status}`}
        onPress={() => setOpen(!open)}
        pressedScale={0.98}
        style={[styles.header, { backgroundColor: c.surface, borderColor: c.line }]}
      >
        <View style={styles.text}>
          <AppText variant="bodyStrong">{title}</AppText>
          <AppText variant="small" tone="muted">
            {status}
          </AppText>
        </View>
        <Chevron size={22} color={c.text} strokeWidth={2.25} />
      </PressableScale>
      {open && (
        <Animated.View entering={FadeIn.duration(motion.base)} style={styles.body}>
          <AppText variant="body" tone="muted">
            {body}
          </AppText>
          {byHand && (
            <View style={styles.area}>
              <AppText variant="body">{t.count.body}</AppText>
              <View style={[styles.stepper, { borderColor: c.skeleton }]}>
                <AppText variant="bodyStrong" style={styles.text} accessibilityLiveRegion="polite">
                  {t.count.passed(byHand.credits)}
                </AppText>
                <IconButton icon={Minus} label={t.count.less(title)} onPress={() => byHand.change(-1)} />
                <IconButton icon={Plus} label={t.count.more(title)} onPress={() => byHand.change(1)} />
              </View>
            </View>
          )}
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
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderRadius: radius.tile, paddingStart: space.md },
});
