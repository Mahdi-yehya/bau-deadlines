import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, RotateCcw, X } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { CourseChip } from '../components/CourseChip';
import { IconButton } from '../components/IconButton';
import { CourseGroup } from '../components/plan/CourseGroup';
import { CourseRow } from '../components/plan/CourseRow';
import { CourseSheet } from '../components/plan/CourseSheet';
import { MajorPicker } from '../components/plan/MajorPicker';
import { PlanProgress } from '../components/plan/PlanProgress';
import { StatusIcon } from '../components/plan/StatusIcon';
import { PressableScale } from '../components/PressableScale';
import { strings } from '../data/en/strings';
import {
  blockedWithout,
  countByHand,
  courseOf,
  electiveCount,
  electives,
  finish,
  finishedCourses,
  groupCount,
  groupCourses,
  ifYouPass,
  isSummer,
  leaveMajor,
  KINDS,
  limits,
  mark,
  missingPre,
  nextSemester,
  nextTerm,
  progress,
  semesterUnknown,
  statusOf,
  tellTerm,
  termNumber,
  toggleNext,
} from '../plan/rules';
import { updatePlan, usePlan } from '../plan/store';
import type { Major, PlanCourse, PlanState } from '../plan/types';
import { border, minTap, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';
import { useGutter } from '../hooks/useGutter';

/** "You can also take" starts with this many semesters after the next one. */
const SOON = 2;

type ViewProps = { major: Major; state: PlanState; open: (course: PlanCourse) => void };

/** Every list you choose from: the major's own electives, then BAU's shared lists. */
const listsOf = (major: Major, state: PlanState) =>
  [
    { id: 'elective', name: major.electives?.name, note: major.electives?.note, byHand: undefined, count: electiveCount(major, state), courses: electives(major) },
    ...major.groups.map((g) => ({
      id: g.id,
      name: g.name,
      note: g.note,
      byHand: g.byHand ? { credits: state.counted[g.id] ?? 0, change: (by: 1 | -1) => updatePlan((s) => countByHand(major, s, g.id, by)) } : undefined,
      count: groupCount(major, state, g.id),
      courses: groupCourses(major, g.id),
    })),
  ].filter((l) => l.count.total > 0);

/** "Semester 3" or "Summer 1", counted the way BAU does. */
const termName = (major: Major, term: number) => strings.plan.all[isSummer(major, term) ? 'summer' : 'semester'](termNumber(major, term));

function changeMajor() {
  const t = strings.plan.change;
  const change = () => updatePlan(leaveMajor);
  if (Platform.OS === 'web') return change(); // the web demo has no alerts
  Alert.alert(t.title, t.body, [
    { text: t.no, style: 'cancel' },
    { text: t.yes, onPress: change },
  ]);
}

/** My plan: what to take next semester, and every course of the degree with what it needs. */
export default function PlanScreen() {
  const g = useGutter();
  const t = strings.plan;
  const c = useColors();
  const back = useRtlIcon();
  const { state, loaded, major, moodleNames } = usePlan();
  const [tab, setTab] = useState<'next' | 'all'>('next');
  const [sheet, setSheet] = useState<PlanCourse | null>(null);
  const finished = major ? finishedCourses(major, state, moodleNames) : [];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={[styles.bar, g(space.sm)]}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/courses'))} />
        </View>
      </View>
      {loaded && !major && <MajorPicker onPick={(m) => updatePlan((s) => ({ ...s, major: m.id }))} />}
      {loaded && major && (
        <ScrollView contentContainerStyle={[styles.content, g(space.lg)]}>
          <View style={styles.head}>
            <AppText variant="title" accessibilityRole="header">
              {t.title}
            </AppText>
            <AppText variant="body" tone="muted">
              {major.name}
            </AppText>
          </View>
          {major.note && <AppText variant="body">{major.note}</AppText>}
          <PlanProgress {...progress(major, state)} />
          {finished.length > 0 && <Finished courses={finished} />}
          {(state.guessed.length > 0 || semesterUnknown(major, state)) && <Earlier key={major.id} major={major} guessed={state.guessed.length} />}
          <View style={styles.tabs}>
            {(['next', 'all'] as const).map((key) => (
              <CourseChip key={key} label={t.tabs[key]} selected={tab === key} onPress={() => setTab(key)} />
            ))}
          </View>
          {tab === 'next' ? <NextSemester major={major} state={state} open={setSheet} /> : <AllCourses major={major} state={state} open={setSheet} />}
          <AppText variant="small" tone="muted">
            {t.source(major.name, major.checked, major.source)}
          </AppText>
          <Button label={t.change.button} variant="ghost" size="sm" onPress={changeMajor} fullWidth />
        </ScrollView>
      )}
      {major && <CourseSheet major={major} state={state} course={sheet} onClose={() => setSheet(null)} onOpen={setSheet} />}
    </SafeAreaView>
  );
}

/** Last semester's courses left Moodle: which ones did you pass? */
function Finished({ courses }: { courses: PlanCourse[] }) {
  const t = strings.plan.finished;
  const c = useColors();
  const answer = (course: PlanCourse, passed: boolean) => {
    if (passed) haptic.success();
    updatePlan((s) => finish(s, course.code, passed));
  };
  return (
    <Animated.View entering={FadeIn.duration(motion.base)} style={[styles.finished, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View style={styles.head}>
        <AppText variant="card" accessibilityRole="header">
          {t.title}
        </AppText>
        <AppText variant="small" tone="muted">
          {t.body}
        </AppText>
      </View>
      {courses.map((course) => (
        <View key={course.code} style={styles.question}>
          <AppText variant="bodyStrong">{course.title}</AppText>
          <View style={styles.answers}>
            {[true, false].map((passed) => (
              <PressableScale
                key={String(passed)}
                accessibilityRole="button"
                accessibilityLabel={passed ? t.yesFor(course.title) : t.noFor(course.title)}
                onPress={() => answer(course, passed)}
                style={[styles.answer, { borderColor: c.line }]}
              >
                <AppText variant="label">{passed ? t.yes : t.no}</AppText>
              </PressableScale>
            ))}
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

/** What noodle thinks you passed before this semester, or the one question it needs to work it out. */
function Earlier({ major, guessed }: { major: Major; guessed: number }) {
  const t = strings.plan;
  const c = useColors();
  const [changing, setChanging] = useState(false);
  const ask = changing || guessed === 0;
  const button = (label: string, onPress: () => void) => (
    <PressableScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.answer, { borderColor: c.line }]}>
      <AppText variant="label">{label}</AppText>
    </PressableScale>
  );
  const terms = Array.from({ length: major.semesters }, (_, i) => i + 1);

  return (
    <Animated.View entering={FadeIn.duration(motion.base)} style={[styles.finished, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View style={styles.head}>
        <AppText variant="card" accessibilityRole="header">
          {ask ? t.which.title : t.guessed.title}
        </AppText>
        <AppText variant="body">{ask ? t.which.body : t.guessed.body(guessed)}</AppText>
        {!ask && (
          <AppText variant="small" tone="muted">
            {t.guessed.lists}
          </AppText>
        )}
      </View>
      {ask ? (
        <View style={styles.terms}>
          {terms.map((term) => (
            <CourseChip
              key={term}
              label={termName(major, term)}
              selected={false}
              onPress={() => {
                haptic.success();
                updatePlan((s) => tellTerm(major, s, term));
              }}
            />
          ))}
        </View>
      ) : (
        <View style={styles.answers}>
          {button(t.guessed.yes, () => {
            haptic.success();
            updatePlan((s) => ({ ...s, guessed: [] }));
          })}
          {button(t.guessed.no, () => setChanging(true))}
        </View>
      )}
    </Animated.View>
  );
}

function NextSemester({ major, state, open }: ViewProps) {
  const t = strings.plan;
  const c = useColors();
  const [showFar, setShowFar] = useState(false);
  const n = nextSemester(major, state);
  const picked = n.codes.map((code) => courseOf(major, code)!);
  const others = major.courses.filter((x) => !n.codes.includes(x.code) && statusOf(major, state, x) === 'open');
  const allPassed = major.courses.every((x) => x.semester === undefined || state.passed.includes(x.code));
  const { min, max, summer, overRule } = limits(major, state);
  const { term, skipped } = nextTerm(major, state);
  const limit = summer
    ? n.credits > max
      ? t.next.overSummer(max)
      : t.next.summer(max)
    : n.credits > max
      ? t.next.over(max)
      : n.credits < min
        ? t.next.under(min)
        : overRule
          ? t.next.planOver(max, major.maxCredits)
          : t.next.within(min, max);

  const note = (x: PlanCourse) => {
    const pass = ifYouPass(state, x);
    const waits = blockedWithout(major, x.code).length;
    return [pass.length ? t.next.ifYouPass(pass.join(t.and)) : null, waits ? t.next.unlocks(waits) : null].filter(Boolean).join(' · ');
  };
  const toggle = (x: PlanCourse) => updatePlan((s) => toggleNext(major, s, x.code));
  const addRow = (x: PlanCourse) => (
    <CourseRow key={x.code} course={x} note={[x.semester ? t.next.later(termName(major, x.semester)) : null, note(x)].filter(Boolean).join(' · ')} onPress={() => open(x)} trailing={<IconButton icon={Plus} label={x.credits ? t.next.addCourse(x.title) : t.next.setCredits(x.title)} onPress={() => (x.credits ? toggle(x) : open(x))} />} />
  );
  const required = others.filter((x) => x.semester !== undefined);
  // Without prerequisites, even a last-semester course is open on day one. Those stay behind a button.
  const soon = required.filter((x) => x.semester! <= term + SOON);
  const far = required.length - soon.length;
  const rooms = KINDS.filter((kind) => n.room[kind] > 0);
  // Full lists have nothing left to offer.
  const lists = listsOf(major, state)
    .map((l) => ({ ...l, courses: l.courses.filter((x) => others.includes(x)) }))
    .filter((l) => (l.courses.length > 0 || l.byHand) && l.count.passed + l.count.taking < l.count.total);

  return (
    <>
      <View style={styles.group}>
        <AppText variant="label" tone="muted">
          {n.yours ? t.next.yours : t.next.suggested}
        </AppText>
        <AppText variant="section" accessibilityLiveRegion="polite">
          {t.next.credits(n.credits)}
        </AppText>
        <AppText variant="body" tone="muted">
          {allPassed && n.credits === 0 ? t.next.done : n.credits === 0 && !summer ? t.next.empty : limit}
        </AppText>
      </View>

      <View style={styles.list}>
        {picked.map((x, i) => (
          <Animated.View key={x.code} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.enter)} layout={LinearTransition.duration(motion.base)}>
            <CourseRow strong course={x} note={note(x)} onPress={() => open(x)} trailing={<IconButton icon={X} label={t.next.removeCourse(x.title)} onPress={() => toggle(x)} />} />
          </Animated.View>
        ))}
        {rooms.length > 0 && (
          <View style={[styles.room, { borderColor: c.skeleton }]}>
            <AppText variant="bodyStrong">{t.next.room}</AppText>
            {rooms.map((kind) => (
              <AppText key={kind} variant="body">
                {t.next.roomFor[kind](n.room[kind])}
              </AppText>
            ))}
            <AppText variant="small" tone="muted">
              {t.next.roomBody}
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <Button label={t.next.ask} onPress={() => router.push('/ask')} fullWidth />
        {n.yours && <Button label={t.next.reset} icon={RotateCcw} variant="ghost" size="sm" onPress={() => updatePlan((s) => ({ ...s, next: null }))} fullWidth />}
        {summer && <Button label={t.next.skip} variant="ghost" size="sm" onPress={() => updatePlan((s) => ({ ...s, skipped: [...s.skipped, term], next: null }))} fullWidth />}
        {skipped !== null && <Button label={t.next.unskip(termNumber(major, skipped))} variant="ghost" size="sm" onPress={() => updatePlan((s) => ({ ...s, skipped: s.skipped.filter((x) => x !== skipped), next: null }))} fullWidth />}
      </View>

      {required.length > 0 && (
        <View style={styles.list}>
          <AppText variant="card" accessibilityRole="header">
            {t.next.add}
          </AppText>
          {(showFar ? required : soon).map(addRow)}
          {far > 0 && !showFar && <Button label={t.next.far(far)} variant="ghost" size="sm" onPress={() => setShowFar(true)} fullWidth />}
        </View>
      )}
      {lists.length > 0 && (
        <View style={styles.list}>
          <AppText variant="card" accessibilityRole="header">
            {t.next.lists}
          </AppText>
          {lists.map((l) => (
            <CourseGroup key={l.id} {...l} row={addRow} />
          ))}
        </View>
      )}
    </>
  );
}

function AllCourses({ major, state, open }: ViewProps) {
  const t = strings.plan;
  const row = (x: PlanCourse) => {
    const status = statusOf(major, state, x);
    const missing = missingPre(state, x);
    const note = status === 'locked' ? t.needs((missing.length ? missing : (x.co ?? [])).join(t.and)) : status === 'open' ? undefined : state.guessed.includes(x.code) ? t.guessed.status : t.status[status];
    return <CourseRow key={x.code} course={x} note={note} statusLabel={status === 'open' || status === 'locked' ? t.status[status] : undefined} leading={<StatusIcon status={status} />} onPress={() => open(x)} />;
  };
  const byHand = state.extra.university + state.extra.science;
  const semesters = Array.from({ length: major.semesters }, (_, i) => i + 1);

  return (
    <>
      <AppText variant="body" tone="muted">
        {t.all.hint}
      </AppText>
      {semesters.map((s) => {
        const courses = major.courses.filter((x) => x.semester === s);
        const left = courses.filter((x) => !state.passed.includes(x.code));
        return (
          <View key={s} style={styles.list}>
            <View style={styles.semester}>
              <AppText variant="card" accessibilityRole="header" style={styles.flex}>
                {termName(major, s)}
              </AppText>
              {left.length > 0 && (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`${t.all.allPassed}, ${termName(major, s)}`}
                  onPress={() => updatePlan((st) => mark(st, left.map((x) => x.code), 'passed'))}
                  style={styles.link}
                >
                  <AppText variant="label" style={styles.underline}>
                    {t.all.allPassed}
                  </AppText>
                </PressableScale>
              )}
            </View>
            {courses.map(row)}
          </View>
        );
      })}

      <View style={styles.list}>
        <AppText variant="card" accessibilityRole="header">
          {t.all.lists}
        </AppText>
        {byHand > 0 && (
          <View style={styles.group}>
            <AppText variant="body">{t.byHand.body(byHand)}</AppText>
            <Button label={t.byHand.remove} variant="ghost" size="sm" onPress={() => updatePlan((st) => ({ ...st, extra: { university: 0, science: 0 } }))} />
          </View>
        )}
        {listsOf(major, state).map((l) => (
          <CourseGroup key={l.id} {...l} row={row} />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  bar: { paddingHorizontal: space.sm, paddingTop: space.xs },
  content: { paddingHorizontal: space.lg, paddingTop: space.xs, paddingBottom: 80, gap: space.xl },
  head: { gap: space.xxs },
  tabs: { flexDirection: 'row', gap: space.xs },
  group: { gap: space.xxs },
  list: { gap: space.sm },
  actions: { gap: space.xs },
  room: { gap: 2, padding: space.md, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.tile },
  semester: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  link: { minHeight: minTap, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
  finished: { gap: space.lg, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  question: { gap: space.xs },
  terms: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  answers: { flexDirection: 'row', gap: space.xs },
  answer: { flex: 1, minHeight: minTap, alignItems: 'center', justifyContent: 'center', borderWidth: border.card, borderRadius: radius.chip },
});
