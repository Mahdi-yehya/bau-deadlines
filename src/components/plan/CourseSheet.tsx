import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '../../data/en/strings';
import { courseOf, mark, statusOf, unlocks } from '../../plan/rules';
import { updatePlan } from '../../plan/store';
import type { Major, PlanCourse, PlanState } from '../../plan/types';
import { border, brand, minTap, radius, space, useColors } from '../../theme';
import { haptic } from '../../utils/haptics';
import { AppText } from '../AppText';
import { Button } from '../Button';
import { PressableScale } from '../PressableScale';
import { StatusIcon } from './StatusIcon';

type Props = { major: Major; state: PlanState; course: PlanCourse | null; onClose: () => void; onOpen: (course: PlanCourse) => void };

const CHOICES = ['none', 'taking', 'passed'] as const;

/** One course: what it needs, what waits for it, and whether you passed it. */
export function CourseSheet({ major, state, course, onClose, onOpen }: Props) {
  const t = strings.plan;
  const c = useColors();
  const insets = useSafeAreaInsets();
  const find = (codes: string[] | undefined) => (codes ?? []).map((code) => courseOf(major, code)).filter((x): x is PlanCourse => !!x);
  const pre = find(course?.pre);
  const co = find(course?.co);
  const after = course ? unlocks(major, course.code) : [];
  const status = course ? statusOf(major, state, course) : 'open';
  const choice = status === 'passed' || status === 'taking' ? status : 'none';

  const lines = (courses: PlanCourse[]) =>
    courses.map((x) => {
      const s = statusOf(major, state, x);
      return (
        <PressableScale
          key={x.code}
          accessibilityRole="button"
          accessibilityLabel={`${x.code}, ${x.title}. ${t.status[s]}`}
          onPress={() => onOpen(x)}
          pressedScale={0.98}
          style={styles.line}
        >
          <StatusIcon status={s} />
          <View style={styles.lineText}>
            <AppText variant="bodyStrong">{x.title}</AppText>
            <AppText variant="small" tone="muted">
              {`${x.code} · ${t.status[s]}`}
            </AppText>
          </View>
        </PressableScale>
      );
    });

  return (
    <Modal visible={course !== null} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel={t.sheet.close} />
      <View style={[styles.sheet, { backgroundColor: c.background, borderColor: c.line, paddingBottom: insets.bottom + space.md }]}>
        <View style={[styles.grabber, { backgroundColor: c.skeleton }]} />
        {course && (
          <ScrollView key={course.code} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.head}>
              <AppText variant="label" tone="muted">
                {`${course.code} · ${t.next.credits(course.credits)}`}
              </AppText>
              <AppText variant="section" accessibilityRole="header">
                {course.title}
              </AppText>
            </View>

            <View style={styles.group}>
              <AppText variant="label" tone="muted">
                {t.sheet.mark}
              </AppText>
              <View style={styles.choices} accessibilityRole="radiogroup">
                {CHOICES.map((key) => {
                  const selected = key === choice;
                  return (
                    <PressableScale
                      key={key}
                      haptics="none"
                      accessibilityRole="radio"
                      accessibilityState={{ selected, checked: selected }}
                      accessibilityLabel={t.status[key]}
                      onPress={() => {
                        haptic.select();
                        updatePlan((s) => mark(s, [course.code], key));
                      }}
                      style={[styles.choice, { borderColor: selected ? c.line : c.skeleton, backgroundColor: selected ? brand.noodle : c.surface }]}
                    >
                      <AppText variant="label" tone={selected ? 'onBrand' : 'default'} style={styles.center}>
                        {t.status[key]}
                      </AppText>
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            <View style={styles.group}>
              <AppText variant="label" tone="muted">
                {t.sheet.needs}
              </AppText>
              {pre.length ? lines(pre) : co.length ? null : <AppText variant="body">{t.sheet.needsNothing}</AppText>}
              {co.length > 0 && (
                <>
                  <AppText variant="body">{t.sheet.together}</AppText>
                  {lines(co)}
                </>
              )}
            </View>

            <View style={styles.group}>
              <AppText variant="label" tone="muted">
                {t.sheet.unlocks}
              </AppText>
              {after.length ? lines(after) : <AppText variant="body">{t.sheet.unlocksNothing}</AppText>}
            </View>

            <Button label={t.sheet.close} variant="secondary" size="sm" onPress={onClose} fullWidth />
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, minHeight: 80, backgroundColor: 'rgba(23, 21, 28, 0.45)' }, // Ink, see-through
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderWidth: border.card,
    borderBottomWidth: 0,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  content: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.xl },
  head: { gap: space.xxs },
  group: { gap: space.xs },
  choices: { flexDirection: 'row', gap: space.xs },
  choice: { flex: 1, minHeight: minTap, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xxs, borderWidth: border.card, borderRadius: radius.tile },
  center: { textAlign: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: minTap },
  lineText: { flex: 1 },
});
