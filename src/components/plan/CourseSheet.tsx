import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { strings } from '../../data/en/strings';
import { courseOf, mark, setCredits, statusOf, unlocks } from '../../plan/rules';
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
const CREDITS = [1, 2, 3];
/** BAU's university lists never mention prerequisites. */
const UNI_LISTS = ['social', 'humanities', 'other', 'university'];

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
  const unsure = course?.unsure || (course?.group && UNI_LISTS.includes(course.group));
  // BAU's list has no credits for it: you can fill them in, and change them later.
  const askCredits = course && (course.credits === 0 || state.credits[course.code] !== undefined);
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
                {`${course.code} · ${course.credits ? t.next.credits(course.credits) : t.noCredits}`}
              </AppText>
              <AppText variant="section" accessibilityRole="header">
                {course.title}
              </AppText>
            </View>

            {askCredits && (
              <View style={styles.group}>
                <AppText variant="label" tone="muted">
                  {t.sheet.credits}
                </AppText>
                <Choices
                  options={CREDITS.map((n) => ({ key: n, label: String(n), spoken: t.next.credits(n) }))}
                  selected={course.credits}
                  onSelect={(n) => updatePlan((s) => setCredits(s, course.code, n))}
                />
                <AppText variant="small" tone="muted">
                  {t.sheet.creditsBody}
                </AppText>
              </View>
            )}

            <View style={styles.group}>
              <AppText variant="label" tone="muted">
                {t.sheet.mark}
              </AppText>
              <Choices
                options={CHOICES.map((key) => ({ key, label: t.status[key] }))}
                selected={choice}
                onSelect={(key) => updatePlan((s) => mark(s, [course.code], key))}
              />
            </View>

            <View style={styles.group}>
              <AppText variant="label" tone="muted">
                {t.sheet.needs}
              </AppText>
              {pre.length ? lines(pre) : co.length || course.asks ? null : <AppText variant="body">{unsure ? t.sheet.needsUnsure : t.sheet.needsNothing}</AppText>}
              {co.length > 0 && (
                <>
                  <AppText variant="body">{t.sheet.together}</AppText>
                  {lines(co)}
                </>
              )}
              {course.asks && <AppText variant="body">{t.sheet.asks(course.asks)}</AppText>}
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

type ChoicesProps<K> = { options: { key: K; label: string; spoken?: string }[]; selected: K; onSelect: (key: K) => void };

function Choices<K extends string | number>({ options, selected, onSelect }: ChoicesProps<K>) {
  const c = useColors();
  return (
    <View style={styles.choices} accessibilityRole="radiogroup">
      {options.map(({ key, label, spoken }) => {
        const on = key === selected;
        return (
          <PressableScale
            key={key}
            haptics="none"
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            accessibilityLabel={spoken ?? label}
            onPress={() => {
              haptic.select();
              onSelect(key);
            }}
            style={[styles.choice, { borderColor: on ? c.line : c.skeleton, backgroundColor: on ? brand.noodle : c.surface }]}
          >
            <AppText variant="label" tone={on ? 'onBrand' : 'default'} style={styles.center}>
              {label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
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
