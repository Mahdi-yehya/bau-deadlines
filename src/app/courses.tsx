import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { courseStatus, NewMarker } from '../components/CourseStrip';
import { IconButton } from '../components/IconButton';
import { PressableScale } from '../components/PressableScale';
import { SkeletonBlock } from '../components/Skeleton';
import { StateMessage } from '../components/StateMessage';
import { strings } from '../data/en/strings';
import { courseCards, type CourseCard } from '../material/inbox';
import { checkMaterial, useMaterial } from '../material/store';
import { MoodleError } from '../moodle/api';
import { border, minTap, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';

/** Every course you're in, with or without updates. Courses with something new come first. */
export default function Courses() {
  const t = strings.courses;
  const c = useColors();
  const { token, user, signOut } = useAuth();
  const m = useMaterial();
  const cards = useMemo(() => courseCards(m), [m]);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());
  const back = useRtlIcon();

  const check = useCallback(async () => {
    if (!token || !user) return;
    try {
      await checkMaterial(token, user.userid);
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
  const loading = !m.loaded || (m.courses.length === 0 && m.checking);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.bar}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.material.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} colors={[c.accent]} />}
      >
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          {t.title}
        </AppText>

        {loading ? (
          <View style={styles.list} accessible accessibilityLabel={t.title}>
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} width="100%" height={76} rounded={radius.tile} />
            ))}
          </View>
        ) : cards.length === 0 ? (
          <StateMessage kind="error" title={strings.material.error.title} body={strings.material.error.body} actionLabel={strings.material.error.retry} onAction={onRefresh} />
        ) : (
          <View style={styles.list}>
            {cards.map((card, i) => (
              <Animated.View key={card.id} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.enter)}>
                <CourseRow card={card} now={now} onOpen={open} />
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function CourseRow({ card, now, onOpen }: { card: CourseCard; now: number; onOpen: (id: number) => void }) {
  const c = useColors();
  const chevron = useRtlIcon();
  const fresh = card.unread > 0;
  const status = courseStatus(card, now);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${card.name}. ${fresh ? `${strings.courses.marker(card.unread)}. ` : ''}${status}`}
      onPress={() => onOpen(card.id)}
      pressedScale={0.98}
      style={[styles.row, { backgroundColor: c.surface, borderColor: fresh ? c.line : c.skeleton }]}
    >
      <View style={styles.rowText}>
        <AppText variant="card" numberOfLines={3}>
          {card.name}
        </AppText>
        <AppText variant="small" tone="muted">
          {status}
        </AppText>
      </View>
      {fresh && <NewMarker count={card.unread} />}
      <View style={chevron}>
        <ChevronRight size={20} color={c.textMuted} strokeWidth={2.25} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.sm, paddingTop: space.xs },
  content: { paddingHorizontal: space.lg, paddingBottom: 80, flexGrow: 1, gap: space.xl },
  title: { marginTop: space.xs },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: minTap + space.xl,
    paddingVertical: space.md,
    paddingStart: space.lg,
    paddingEnd: space.md,
    borderWidth: border.card,
    borderRadius: radius.tile,
  },
  rowText: { flex: 1, gap: 2 },
});
