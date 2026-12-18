import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ExternalLink } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { MOODLE_URL } from '../config';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { MaterialRow } from '../components/MaterialRow';
import { SkeletonBlock } from '../components/Skeleton';
import { StateMessage } from '../components/StateMessage';
import { strings } from '../data/en/strings';
import type { MaterialItem } from '../material/inbox';
import { checkMaterial, markMaterialRead, useMaterial } from '../material/store';
import { MoodleError } from '../moodle/api';
import { motion, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';

/**
 * What doctors posted lately, newest first: for one course (from the "Your courses" strip),
 * or for all courses grouped by course (from a multi-course alert).
 */
export function MaterialScreen({ courseId }: { courseId?: number }) {
  const t = strings.material;
  const c = useColors();
  const { token, user, signOut } = useAuth();
  const m = useMaterial();
  const items = useMemo(() => (courseId === undefined ? m.items : m.items.filter((i) => i.courseId === courseId)), [m.items, courseId]);
  const course = courseId === undefined ? undefined : m.courses.find((x) => x.id === courseId);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());
  const backStyle = useRtlIcon();

  // Unread dots stay while you look; leaving the screen counts as "seen" and clears the badge.
  const shownRef = useRef<string[]>([]);
  useEffect(() => {
    shownRef.current = items.map((i) => i.key);
  }, [items]);
  useEffect(() => () => void markMaterialRead(shownRef.current), []);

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

  const onOpen = (item: MaterialItem) => {
    haptic.tap();
    markMaterialRead([item.key]);
    Linking.openURL(item.url).catch(() => {});
  };

  const groups = useMemo(() => {
    const byCourse = new Map<number, { name: string; items: MaterialItem[] }>();
    for (const i of items) {
      const g = byCourse.get(i.courseId) ?? { name: i.courseName, items: [] };
      g.items.push(i);
      byCourse.set(i.courseId, g);
    }
    return [...byCourse.values()]; // items are newest first, so the freshest course leads
  }, [items]);

  const firstLoad = !m.loaded || (m.checkedAt === null && m.checking);
  let index = 0;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.bar}>
        <View style={backStyle}>
          <IconButton icon={ArrowLeft} label={t.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} colors={[c.accent]} />}
      >
        <View style={styles.head}>
          <AppText variant="title" accessibilityRole="header" style={styles.title}>
            {course?.name ?? t.title}
          </AppText>
          {courseId !== undefined && (
            <Button
              label={strings.courses.openInMoodle}
              icon={ExternalLink}
              variant="secondary"
              size="sm"
              onPress={() => Linking.openURL(`${MOODLE_URL}/course/view.php?id=${courseId}`).catch(() => {})}
            />
          )}
        </View>

        {firstLoad ? (
          <View style={styles.skeleton} accessible accessibilityLabel={t.title}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.group}>
                <SkeletonBlock width={160} height={16} />
                <SkeletonBlock width="100%" height={68} rounded={16} />
                <SkeletonBlock width="100%" height={68} rounded={16} />
              </View>
            ))}
          </View>
        ) : items.length === 0 ? (
          m.failed ? (
            <StateMessage kind="error" title={t.error.title} body={t.error.body} actionLabel={t.error.retry} onAction={onRefresh} />
          ) : (
            // Right after the first check everything is "already there", so say what happens next.
            <StateMessage kind="empty" {...(m.justStarted ? t.firstCheck : courseId !== undefined ? strings.courses.empty : t.empty)} />
          )
        ) : (
          <Animated.View entering={FadeIn.duration(motion.base)} style={styles.groups}>
            {groups.map((g) => (
              <View key={g.name} style={styles.group}>
                {courseId === undefined && (
                  <AppText variant="label" tone="muted" accessibilityRole="header">
                    {g.name.toUpperCase()}
                  </AppText>
                )}
                {g.items.map((item) => (
                  <Animated.View key={item.key} entering={FadeInDown.delay(Math.min(index++, 8) * motion.stagger).duration(motion.enter)}>
                    <MaterialRow item={item} now={now} onOpen={onOpen} />
                  </Animated.View>
                ))}
              </View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: space.sm, paddingTop: space.xs },
  content: { paddingHorizontal: space.lg, paddingBottom: 80, flexGrow: 1, gap: space.xl },
  head: { gap: space.md, alignItems: 'flex-start' },
  title: { marginTop: space.xs },
  skeleton: { gap: space.xl },
  groups: { gap: space.xl },
  group: { gap: space.sm },
});
