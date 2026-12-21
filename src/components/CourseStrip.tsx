import { ScrollView, StyleSheet, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';
import { strings } from '../data/en/strings';
import type { CourseCard } from '../material/inbox';
import { brand, border, fonts, motion, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { timeAgo } from './MaterialRow';
import { PressableScale } from './PressableScale';
import { SkeletonBlock } from './Skeleton';
import { useRtlIcon } from '../utils/rtl';
import { useGutter } from '../hooks/useGutter';

type Props = {
  cards: CourseCard[]; // only courses with something new
  loading: boolean;
  now: number;
  onOpen: (courseId: number) => void;
  onSeeAll: () => void;
};

/**
 * Bottom of home, under the deadlines: the courses that have something new, with a
 * notification marker. "See all courses" opens the full list, also when nothing is new.
 */
export function CourseStrip({ cards, loading, now, onOpen, onSeeAll }: Props) {
  const g = useGutter();
  const t = strings.courses;
  const c = useColors();
  const chevron = useRtlIcon();

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <AppText variant="section" accessibilityRole="header" style={styles.heading}>
          {t.updatesTitle}
        </AppText>
        <PressableScale accessibilityRole="button" accessibilityLabel={t.seeAll} onPress={onSeeAll} hitSlop={8} style={styles.seeAll}>
          <AppText variant="bodyStrong">{t.seeAll}</AppText>
          <View style={chevron}>
            <ChevronRight size={18} color={c.text} strokeWidth={2.5} />
          </View>
        </PressableScale>
      </View>

      {!loading && cards.length === 0 ? (
        <AppText variant="body" tone="muted">
          {t.noUpdates}
        </AppText>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.scroller, { marginHorizontal: -g(space.lg).paddingHorizontal }]} contentContainerStyle={[styles.row, g(space.lg)]}>
          {loading && cards.length === 0
            ? [0, 1].map((i) => <CardSkeleton key={i} />)
            : cards.map((card, i) => (
                <Animated.View key={card.id} entering={FadeInRight.delay(Math.min(i, 6) * motion.stagger).duration(motion.enter)}>
                  <Card card={card} now={now} onOpen={onOpen} />
                </Animated.View>
              ))}
        </ScrollView>
      )}
    </View>
  );
}

function Card({ card, now, onOpen }: { card: CourseCard; now: number; onOpen: (id: number) => void }) {
  const t = strings.courses;
  const c = useColors();
  const fresh = card.unread > 0;
  const status = courseStatus(card, now);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${card.name}. ${fresh ? `${t.marker(card.unread)}. ` : ''}${status}`}
      onPress={() => onOpen(card.id)}
      style={[
        styles.card,
        { backgroundColor: c.surface, borderColor: fresh ? c.line : c.skeleton },
      ]}
    >
      {/* Top edge: the notification marker, like an app badge, only when something is new */}
      <View style={styles.top}>
        {fresh ? (
          <NewMarker count={card.unread} />
        ) : (
          <View style={styles.markerSpace} />
        )}
      </View>
      <AppText variant="card" numberOfLines={3} style={styles.name}>
        {card.name}
      </AppText>
      <AppText variant="small" tone="muted" numberOfLines={1}>
        {status}
      </AppText>
    </PressableScale>
  );
}

function CardSkeleton() {
  const c = useColors();
  return (
    <View style={[styles.card, { borderColor: c.skeleton, backgroundColor: c.surface }]}>
      <SkeletonBlock width={64} height={22} rounded={11} />
      <SkeletonBlock width="90%" height={16} />
      <SkeletonBlock width="70%" height={16} />
      <SkeletonBlock width="55%" height={12} />
    </View>
  );
}

/** "Updated 2 h ago", "Last update yesterday" or "Nothing new lately". */
export function courseStatus(card: CourseCard, now: number): string {
  const t = strings.courses;
  if (card.latestAt === null) return t.nothingNew;
  return card.unread > 0 ? t.updated(timeAgo(card.latestAt, now)) : t.lastUpdate(timeAgo(card.latestAt, now));
}

/** The yellow "● 2 new" marker, like an app's notification badge. */
export function NewMarker({ count }: { count: number }) {
  return (
    <Animated.View entering={ZoomIn.duration(motion.base)} style={styles.marker}>
      <View style={styles.markerDot} />
      <AppText style={styles.markerText}>{strings.courses.marker(count)}</AppText>
    </Animated.View>
  );
}

const CARD_WIDTH = 164;

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  heading: { flex: 1 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 48 },
  scroller: { marginHorizontal: -space.lg, flexGrow: 0 },
  row: { paddingHorizontal: space.lg, gap: space.sm },
  card: {
    width: CARD_WIDTH,
    height: 172, // same height for every card, whatever the course name length
    padding: space.md,
    gap: space.xs,
    borderWidth: border.card,
    borderRadius: radius.card,
  },
  top: { flexDirection: 'row', marginBottom: space.xxs },
  name: { flex: 1 },
  marker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: brand.noodle,
  },
  markerDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: brand.ink },
  // Ink on Noodle yellow: 11.4:1
  markerText: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: brand.ink },
  markerSpace: { height: 26 },
});
