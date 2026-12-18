import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';
import { strings } from '../data/en/strings';
import type { CourseCard } from '../material/inbox';
import { brand, border, fonts, motion, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { timeAgo } from './MaterialRow';
import { PressableScale } from './PressableScale';
import { SkeletonBlock } from './Skeleton';

type Props = { cards: CourseCard[]; loading: boolean; now: number; onOpen: (courseId: number) => void };

/** "Your courses" on home: courses with something new come first, with a notification marker. */
export function CourseStrip({ cards, loading, now, onOpen }: Props) {
  const t = strings.courses;
  if (!loading && cards.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <AppText variant="section" accessibilityRole="header">
        {t.title}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroller} contentContainerStyle={styles.row}>
        {loading && cards.length === 0
          ? [0, 1, 2].map((i) => <CardSkeleton key={i} />)
          : cards.map((card, i) => (
              <Animated.View key={card.id} entering={FadeInRight.delay(Math.min(i, 6) * motion.stagger).duration(motion.enter)}>
                <Card card={card} now={now} onOpen={onOpen} />
              </Animated.View>
            ))}
      </ScrollView>
    </View>
  );
}

function Card({ card, now, onOpen }: { card: CourseCard; now: number; onOpen: (id: number) => void }) {
  const t = strings.courses;
  const c = useColors();
  const fresh = card.unread > 0;
  const status = card.latestAt === null ? t.nothingNew : fresh ? t.updated(timeAgo(card.latestAt, now)) : t.lastUpdate(timeAgo(card.latestAt, now));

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
          <Animated.View entering={ZoomIn.duration(motion.base)} style={styles.marker}>
            <View style={styles.markerDot} />
            <AppText style={styles.markerText}>{t.marker(card.unread)}</AppText>
          </Animated.View>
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

const CARD_WIDTH = 164;

const styles = StyleSheet.create({
  wrap: { gap: space.md },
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
