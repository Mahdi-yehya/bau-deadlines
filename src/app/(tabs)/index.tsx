import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/AuthContext';
import { AppText } from '../../components/AppText';
import { CourseChip } from '../../components/CourseChip';
import { CourseStrip } from '../../components/CourseStrip';
import { DeadlineCard, type DeadlineCardData } from '../../components/DeadlineCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { DeadlinesSkeleton } from '../../components/Skeleton';
import { StateMessage } from '../../components/StateMessage';
import { UndoBar } from '../../components/UndoBar';
import { useOpenItem } from '../../hooks/useOpenItem';
import { strings } from '../../data/en/strings';
import { useDeadlines } from '../../hooks/useDeadlines';
import { courseCards } from '../../material/inbox';
import { checkMaterial, useMaterial } from '../../material/store';
import { startBackgroundRefresh } from '../../reminders/backgroundRefresh';
import { getPermission } from '../../reminders/notifications';
import { loadPrefs } from '../../reminders/prefs';
import { motion, space, useColors } from '../../theme';
import { haptic } from '../../utils/haptics';
import { describeDue, type DueGroup } from '../../utils/dueText';

type Row = DeadlineCardData & { group: DueGroup; isMidnight: boolean; courseId: number };

const UNDO_MS = 4000;

export default function Home() {
  const t = strings.home;
  const c = useColors();
  const { token, user, signOut } = useAuth();
  const data = useDeadlines(token, user?.userid ?? null, signOut);
  const material = useMaterial();
  const cards = useMemo(() => courseCards(material).filter((c) => c.unread > 0), [material]);

  // Look for new material quietly in the background of the home screen (the badge updates).
  const userId = user?.userid ?? null;
  const lookForMaterial = useCallback(() => {
    if (token && userId !== null) checkMaterial(token, userId).catch(() => {});
  }, [token, userId]);
  useEffect(lookForMaterial, [lookForMaterial]);
  const [course, setCourse] = useState<number | null>(null);
  const [lastDone, setLastDone] = useState<string | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [now, setNow] = useState(() => new Date());

  // First time on home after logging in: offer reminders. Otherwise keep the background check running.
  useEffect(() => {
    let active = true;
    (async () => {
      const prefs = await loadPrefs();
      if (!active) return;
      if (!prefs.introSeen) {
        router.push('/reminders');
      } else if ((await getPermission()).granted) {
        startBackgroundRefresh();
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Keep "tonight" / "tomorrow" correct if the app stays open past midnight.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const rows: Row[] = useMemo(
    () =>
      data.items
        .filter((d) => !data.done.has(d.key))
        .map((d) => {
          const due = describeDue(d.dueAt, now, strings.due);
          return { ...d, dueLine: due.line, group: due.group, isMidnight: due.isMidnight };
        }),
    [data.items, data.done, now],
  );

  // Course chips: only courses that have something due.
  const courses = useMemo(() => {
    const seen = new Map<number, string>();
    rows.forEach((r) => seen.set(r.courseId, r.courseName));
    return [...seen.entries()];
  }, [rows]);
  const visible = course === null ? rows : rows.filter((r) => r.courseId === course);

  const today = visible.filter((r) => r.group === 'today');
  const week = visible.filter((r) => r.group === 'week');
  const later = visible.filter((r) => r.group === 'later');

  // The top section: what's due today, or else the single next deadline.
  const hasToday = today.length > 0;
  const heroTitle = hasToday ? (today.every((r) => r.isMidnight) ? t.dueTonight : t.dueToday) : t.nextUp;
  const top = hasToday ? today : visible.slice(0, 1);
  const comingUp = hasToday ? week : week.filter((r) => r.key !== top[0]?.key);
  const laterRows = hasToday || top[0]?.group !== 'later' ? later : later.slice(1);

  const onDone = useCallback(
    (key: string) => {
      data.markDone(key);
      setLastDone(key);
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setLastDone(null), UNDO_MS);
    },
    [data],
  );

  const onUndo = () => {
    if (!lastDone) return;
    data.undoDone(lastDone);
    setLastDone(null);
    haptic.tap();
  };

  const { openById } = useOpenItem();
  const onOpen = (key: string) => {
    const d = data.items.find((x) => x.key === key);
    if (!d) return;
    if (d.cmid) return void openById(d.courseId, d.cmid, d.courseName);
    haptic.tap();
    router.push({ pathname: '/course/[id]', params: { id: String(d.courseId) } }); // saved before ids were kept
  };

  const onRefresh = () => {
    haptic.tap();
    data.refresh();
    lookForMaterial();
  };

  const minutesAgo = data.updatedAt ? Math.floor((now.getTime() - data.updatedAt) / 60000) : null;

  const courseStrip = (
    <Animated.View key="courses" layout={LinearTransition.springify().damping(20)}>
      <CourseStrip
        cards={cards}
        loading={!material.loaded || (material.checkedAt === null && material.checking)}
        now={now.getTime()}
        onOpen={(id) => router.push({ pathname: '/course/[id]', params: { id: String(id) } })}
        onSeeAll={() => router.navigate('/courses')}
      />
    </Animated.View>
  );

  let index = 0; // running count, so cards rise in one after another
  const renderCard = (r: Row, hero: boolean) => (
    <Animated.View
      key={r.key}
      entering={FadeInDown.delay(Math.min(index++, 8) * motion.stagger).duration(motion.enter)}
      exiting={FadeOut.duration(motion.base)}
      layout={LinearTransition.springify().damping(20)}
    >
      <DeadlineCard item={r} hero={hero} onDone={onDone} onOpen={onOpen} />
    </Animated.View>
  );

  const section = (title: string, list: Row[], opts: { hero?: boolean; accent?: boolean; big?: boolean } = {}) =>
    list.length > 0 && (
      <Animated.View key={title} layout={LinearTransition.springify().damping(20)} style={styles.section}>
        <AppText variant={opts.big ? 'title' : 'section'} tone={opts.accent ? 'accent' : 'default'} accessibilityRole="header">
          {title}
        </AppText>
        <View style={styles.cards}>{list.map((r, i) => renderCard(r, !!opts.hero && i === 0))}</View>
      </Animated.View>
    );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <ScreenHeader />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={onRefresh} tintColor={c.text} colors={[c.accent]} />}
      >
        {data.status === 'loading' && <DeadlinesSkeleton />}

        {data.status === 'error' && (
          <StateMessage kind="error" title={t.error.title} body={t.error.body} actionLabel={t.error.retry} onAction={data.retry} />
        )}

        {data.status === 'ready' && (
          <Animated.View entering={FadeIn.duration(motion.base)} style={styles.list}>
            {courses.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipRow}>
                <CourseChip label={t.allCourses} selected={course === null} onPress={() => setCourse(null)} />
                {courses.map(([id, name]) => (
                  <CourseChip key={id} label={name} selected={course === id} onPress={() => setCourse(course === id ? null : id)} />
                ))}
              </ScrollView>
            )}

            {visible.length === 0 ? (
              <>
                {course === null ? (
                  <StateMessage kind="empty" title={t.empty.title} body={t.empty.body} />
                ) : (
                  <StateMessage kind="empty" title={t.emptyFiltered.title} body={t.emptyFiltered.body} />
                )}
                {courseStrip}
              </>
            ) : (
              <>
                {section(heroTitle, top, { hero: true, accent: hasToday, big: true })}
                {section(t.comingUp, comingUp)}
                {section(t.later, laterRows)}
                {/* Under all the deadlines: courses with something new */}
                {courseStrip}
              </>
            )}

            {minutesAgo !== null && (
              <AppText variant="small" tone="muted" style={styles.updated}>
                {minutesAgo < 1 ? t.updatedJustNow : t.updatedMinutes(minutesAgo)}
              </AppText>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {lastDone && <UndoBar message={t.markedDone} actionLabel={t.undo} onAction={onUndo} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingStart: space.lg, paddingEnd: space.sm },
  content: { paddingHorizontal: space.lg, paddingBottom: 120, flexGrow: 1 },
  list: { gap: space.xxl },
  chipRow: { marginHorizontal: -space.lg, flexGrow: 0 },
  chips: { paddingHorizontal: space.lg, gap: space.xs, alignItems: 'center' },
  section: { gap: space.md },
  cards: { gap: space.sm },
  updated: { textAlign: 'center' },
});
