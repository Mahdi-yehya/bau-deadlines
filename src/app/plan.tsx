import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronRight, Plus, RotateCcw, X } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { CourseChip } from '../components/CourseChip';
import { IconButton } from '../components/IconButton';
import { NoodleGuy } from '../components/NoodleGuy';
import { CourseRow } from '../components/plan/CourseRow';
import { CourseSheet } from '../components/plan/CourseSheet';
import { CreditStepper } from '../components/plan/CreditStepper';
import { PlanProgress } from '../components/plan/PlanProgress';
import { StatusIcon } from '../components/plan/StatusIcon';
import { PressableScale } from '../components/PressableScale';
import { strings } from '../data/en/strings';
import { MAJORS } from '../plan/majors';
import {
  blockedWithout,
  blockTotal,
  courseOf,
  finish,
  finishedCourses,
  ifYouPass,
  mark,
  missingPre,
  nextSemester,
  progress,
  setExtra,
  setNextExtra,
  statusOf,
  toggleNext,
} from '../plan/rules';
import { updatePlan, usePlan } from '../plan/store';
import type { Extra, Major, PlanCourse, PlanState, Track } from '../plan/types';
import { border, minTap, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';

type ViewProps = { major: Major; state: PlanState; open: (course: PlanCourse) => void };

const KINDS: (keyof Extra)[] = ['university', 'science'];
const TRACKS: (Track | undefined)[] = ['software', 'security', 'ai', undefined];

/** My plan: what to take next semester, and every course of the degree with what it needs. */
export default function PlanScreen() {
  const t = strings.plan;
  const c = useColors();
  const back = useRtlIcon();
  const { state, loaded, major, moodleNames } = usePlan();
  const [tab, setTab] = useState<'next' | 'all'>('next');
  const [sheet, setSheet] = useState<PlanCourse | null>(null);
  const finished = major ? finishedCourses(major, state, moodleNames) : [];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.bar}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/courses'))} />
        </View>
      </View>
      {loaded && !major && <Setup />}
      {loaded && major && (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.head}>
            <AppText variant="title" accessibilityRole="header">
              {t.title}
            </AppText>
            <AppText variant="body" tone="muted">
              {major.name}
            </AppText>
          </View>
          <PlanProgress {...progress(major, state)} />
          {finished.length > 0 && <Finished courses={finished} />}
          <View style={styles.tabs}>
            {(['next', 'all'] as const).map((key) => (
              <CourseChip key={key} label={t.tabs[key]} selected={tab === key} onPress={() => setTab(key)} />
            ))}
          </View>
          {tab === 'next' ? <NextSemester major={major} state={state} open={setSheet} /> : <AllCourses major={major} state={state} open={setSheet} />}
          <AppText variant="small" tone="muted">
            {t.source(major.name, major.checked)}
          </AppText>
        </ScrollView>
      )}
      {major && <CourseSheet major={major} state={state} course={sheet} onClose={() => setSheet(null)} onOpen={setSheet} />}
    </SafeAreaView>
  );
}

function Setup() {
  const t = strings.plan.setup;
  const c = useColors();
  const forward = useRtlIcon();
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <NoodleGuy mood="hello" size={96} />
      <View style={styles.head}>
        <AppText variant="title" accessibilityRole="header">
          {t.title}
        </AppText>
        <AppText variant="body" tone="muted">
          {t.body}
        </AppText>
      </View>
      {MAJORS.map((m) => (
        <PressableScale
          key={m.id}
          accessibilityRole="button"
          accessibilityLabel={`${m.name}. ${t.credits(m.credits)}`}
          onPress={() => updatePlan((s) => ({ ...s, major: m.id }))}
          pressedScale={0.98}
          style={[styles.major, { backgroundColor: c.surface, borderColor: c.line }]}
        >
          <View style={styles.flex}>
            <AppText variant="card">{m.name}</AppText>
            <AppText variant="body" tone="muted">
              {t.credits(m.credits)}
            </AppText>
          </View>
          <ChevronRight size={22} color={c.text} strokeWidth={2.25} style={forward} />
        </PressableScale>
      ))}
      <AppText variant="small" tone="muted">
        {t.only}
      </AppText>
    </ScrollView>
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

function NextSemester({ major, state, open }: ViewProps) {
  const t = strings.plan;
  const n = nextSemester(major, state);
  const picked = n.codes.map((code) => courseOf(major, code)!);
  const others = major.courses.filter((x) => !n.codes.includes(x.code) && statusOf(major, state, x) === 'open');
  const allPassed = major.courses.every((x) => x.semester === undefined || state.passed.includes(x.code));
  const limit = n.credits > major.maxCredits ? t.next.over(major.maxCredits) : n.credits < major.minCredits ? t.next.under(major.minCredits) : t.next.within(major.minCredits, major.maxCredits);

  const note = (x: PlanCourse) => {
    const pass = ifYouPass(state, x);
    const waits = blockedWithout(major, x.code).length;
    return [pass.length ? t.next.ifYouPass(pass.join(t.and)) : null, waits ? t.next.unlocks(waits) : null].filter(Boolean).join(' · ');
  };
  const toggle = (x: PlanCourse) => updatePlan((s) => toggleNext(major, s, x.code));
  const addRow = (x: PlanCourse) => (
    <CourseRow key={x.code} course={x} note={[x.semester ? t.next.later(x.semester) : null, note(x)].filter(Boolean).join(' · ')} onPress={() => open(x)} trailing={<IconButton icon={Plus} label={t.next.addCourse(x.title)} onPress={() => toggle(x)} />} />
  );
  const required = others.filter((x) => x.semester !== undefined);
  const electives = others.filter((x) => x.semester === undefined);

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
          {allPassed && n.credits === 0 ? t.next.done : n.credits === 0 ? t.next.empty : limit}
        </AppText>
      </View>

      {state.passed.length === 0 && state.extra.university === 0 && (
        <AppText variant="body">{t.next.earlier}</AppText>
      )}

      <View style={styles.list}>
        {picked.map((x, i) => (
          <Animated.View key={x.code} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.enter)} layout={LinearTransition.duration(motion.base)}>
            <CourseRow strong course={x} note={note(x)} onPress={() => open(x)} trailing={<IconButton icon={X} label={t.next.removeCourse(x.title)} onPress={() => toggle(x)} />} />
          </Animated.View>
        ))}
        {KINDS.map((kind) => {
          const left = blockTotal(major, kind) - state.extra[kind];
          if (left <= 0) return null;
          return (
            <CreditStepper
              key={kind}
              name={t.blocks[kind]}
              detail={t.blocks[`${kind}Body`]}
              value={t.blocks.planned(n.extra[kind])}
              canLess={n.extra[kind] > 0}
              canMore={n.extra[kind] < left}
              onLess={() => updatePlan((s) => setNextExtra(major, s, kind, n.extra[kind] - 1))}
              onMore={() => updatePlan((s) => setNextExtra(major, s, kind, n.extra[kind] + 1))}
            />
          );
        })}
        {n.electiveRoom > 0 && <AppText variant="body">{t.next.elective(n.electiveRoom)}</AppText>}
      </View>

      <View style={styles.actions}>
        <Button label={t.next.ask} onPress={() => router.push('/ask')} fullWidth />
        {n.yours && <Button label={t.next.reset} icon={RotateCcw} variant="ghost" size="sm" onPress={() => updatePlan((s) => ({ ...s, next: null }))} fullWidth />}
      </View>

      {required.length > 0 && (
        <View style={styles.list}>
          <AppText variant="card" accessibilityRole="header">
            {t.next.add}
          </AppText>
          {required.map(addRow)}
        </View>
      )}
      {electives.length > 0 && (
        <View style={styles.list}>
          <AppText variant="card" accessibilityRole="header">
            {t.next.electives}
          </AppText>
          {electives.map(addRow)}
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
    const note = status === 'locked' ? t.needs((missing.length ? missing : (x.co ?? [])).join(t.and)) : status === 'open' ? undefined : t.status[status];
    return <CourseRow key={x.code} course={x} note={note} statusLabel={status === 'open' || status === 'locked' ? t.status[status] : undefined} leading={<StatusIcon status={status} />} onPress={() => open(x)} />;
  };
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
                {t.all.semester(s)}
              </AppText>
              {left.length > 0 && (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`${t.all.allPassed}, ${t.all.semester(s)}`}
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
        {KINDS.map((kind) => {
          const total = blockTotal(major, kind);
          const had = state.extra[kind];
          return (
            <CreditStepper
              key={kind}
              name={t.blocks[kind]}
              detail={t.blocks[`${kind}Body`]}
              value={t.blocks.passedOf(had, total)}
              canLess={had > 0}
              canMore={had < total}
              onLess={() => updatePlan((s) => setExtra(major, s, kind, had - 1))}
              onMore={() => updatePlan((s) => setExtra(major, s, kind, had + 1))}
            />
          );
        })}
      </View>

      <View style={styles.head}>
        <AppText variant="card" accessibilityRole="header">
          {t.all.electives}
        </AppText>
        <AppText variant="body" tone="muted">
          {t.all.electivesBody(blockTotal(major, 'elective'))}
        </AppText>
      </View>
      {TRACKS.map((track) => (
        <View key={track ?? 'none'} style={styles.list}>
          <AppText variant="label" tone="muted">
            {t.all.tracks[track ?? 'none']}
          </AppText>
          {major.courses.filter((x) => x.semester === undefined && x.track === track).map(row)}
        </View>
      ))}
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
  semester: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  link: { minHeight: minTap, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
  major: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  finished: { gap: space.lg, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  question: { gap: space.xs },
  answers: { flexDirection: 'row', gap: space.xs },
  answer: { flex: 1, minHeight: minTap, alignItems: 'center', justifyContent: 'center', borderWidth: border.card, borderRadius: radius.chip },
});
