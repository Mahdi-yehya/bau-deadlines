import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/AuthContext';
import { AppText } from '../../components/AppText';
import { CourseArt } from '../../components/CourseArt';
import { CourseIconPicker } from '../../components/CourseIconPicker';
import { courseStatus, NewMarker } from '../../components/CourseStrip';
import { PlanCard } from '../../components/plan/PlanCard';
import { PressableScale } from '../../components/PressableScale';
import { Search } from 'lucide-react-native';
import { SkeletonBlock } from '../../components/Skeleton';
import { StateMessage } from '../../components/StateMessage';
import { courseCode, iconFor } from '../../courses/identity';
import { useCourseIcons } from '../../courses/store';
import { strings } from '../../data/en/strings';
import { courseCards, type CourseCard } from '../../material/inbox';
import { checkMaterial, useMaterial } from '../../material/store';
import { MoodleError } from '../../moodle/api';
import { border, minTap, motion, radius, space, useColors } from '../../theme';
import { haptic } from '../../utils/haptics';
import { useGutter } from '../../hooks/useGutter';

/** The Courses tab: every course you're in, with or without updates. New ones come first. */
export default function Courses() {
  const g = useGutter();
  const t = strings.courses;
  const c = useColors();
  const { token, user, signOut } = useAuth();
  const m = useMaterial();
  const cards = useMemo(() => courseCards(m), [m]);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());
  const picks = useCourseIcons();
  const [picking, setPicking] = useState<CourseCard | null>(null);

  const check = useCallback(async () => {
    if (!token) return;
    try {
      await checkMaterial(token, user?.userid ?? null);
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) signOut();
    }
  }, [token, user, signOut]);

  useEffect(() => {
    check();
  }, [check]);

  const onRefresh = async () => {
    haptic.tap();
    setRefreshing(true);
    await check();
    setRefreshing(false);
  };

  const open = (id: number) => router.push({ pathname: '/course/[id]', params: { id: String(id) } });
  const loading = !m.loaded || (m.courses.length === 0 && (m.checking || (m.checkedAt === null && !m.failed)));
  const current = cards.filter((x) => !x.ended || x.unread > 0);
  const earlier = cards.filter((x) => x.ended && x.unread === 0);
  const tile = (card: CourseCard, i: number) => (
    <Animated.View key={card.id} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.enter)}>
      <CourseTile
        card={card}
        icon={iconFor(card, picks)}
        now={now}
        onOpen={open}
        onLongPress={() => {
          haptic.select();
          setPicking(card);
        }}
      />
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, g(space.lg)]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} colors={[c.accent]} />}
      >
        <View style={styles.head}>
          <AppText variant="title" accessibilityRole="header">
            {t.title}
          </AppText>
        </View>
        <PressableScale
          accessibilityRole="search"
          accessibilityLabel={strings.search.field}
          onPress={() => router.push('/search')}
          pressedScale={0.98}
          style={[styles.search, { backgroundColor: c.surface, borderColor: c.line }]}
        >
          <Search size={20} color={c.text} strokeWidth={2.25} />
          <AppText variant="body" tone="muted">
            {strings.search.field}
          </AppText>
        </PressableScale>

        <PlanCard />

        {loading ? (
          <View style={styles.list} accessible accessibilityLabel={t.title}>
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} width="100%" height={150} rounded={radius.card} />
            ))}
          </View>
        ) : cards.length === 0 && !m.failed ? (
          <StateMessage scene="folder" title={t.none.title} body={t.none.body} actionLabel={t.none.retry} onAction={onRefresh} />
        ) : cards.length === 0 ? (
          <StateMessage scene="offline" title={strings.material.error.title} body={strings.material.error.body} actionLabel={strings.material.error.retry} onAction={onRefresh} report="courses" />
        ) : (
          <View style={styles.list}>
            <AppText variant="small" tone="muted">
              {t.picker.hint}
            </AppText>
            {current.map(tile)}
            {earlier.length > 0 && (
              <AppText variant="section" accessibilityRole="header" style={styles.earlier}>
                {t.earlier}
              </AppText>
            )}
            {earlier.map((card, i) => tile(card, current.length + i))}
          </View>
        )}
      </ScrollView>
      <CourseIconPicker course={picking} current={picking ? iconFor(picking, picks) : null} onClose={() => setPicking(null)} />
    </SafeAreaView>
  );
}

type TileProps = {
  card: CourseCard;
  icon: ReturnType<typeof iconFor>;
  now: number;
  onOpen: (id: number) => void;
  onLongPress: () => void;
};

/** One course: its banner (icon + pattern), code, name, and what's new. */
function CourseTile({ card, icon, now, onOpen, onLongPress }: TileProps) {
  const c = useColors();
  const fresh = card.unread > 0;
  const status = courseStatus(card, now);
  const code = courseCode(card.name);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${card.name}. ${fresh ? `${strings.courses.marker(card.unread)}. ` : ''}${status}`}
      accessibilityHint={strings.courses.picker.hint}
      onPress={() => onOpen(card.id)}
      onLongPress={onLongPress}
      delayLongPress={350}
      pressedScale={0.98}
      style={[styles.tile, { backgroundColor: c.surface, borderColor: fresh ? c.line : c.skeleton }]}
    >
      <CourseArt courseId={card.id} icon={icon} height={76} badge={48} />
      <View style={styles.body}>
        <View style={styles.bodyText}>
          {code ? (
            <AppText variant="label" tone="muted">
              {code}
            </AppText>
          ) : null}
          <AppText variant="card" numberOfLines={3}>
            {card.name}
          </AppText>
          <AppText variant="small" tone="muted">
            {status}
          </AppText>
        </View>
        {fresh && <NewMarker count={card.unread} />}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: 80, flexGrow: 1, gap: space.xl },
  head: { marginTop: space.lg, gap: space.xxs },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: minTap + 4,
    paddingHorizontal: space.lg,
    borderWidth: border.card,
    borderRadius: radius.chip,
  },
  list: { gap: space.md },
  earlier: { marginTop: space.lg },
  tile: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  body: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, paddingStart: space.lg },
  bodyText: { flex: 1, gap: 2 },
});
