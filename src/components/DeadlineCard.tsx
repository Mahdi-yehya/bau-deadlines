import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Check, FileText } from 'lucide-react-native';
import { brand, border, radius, space, useColors } from '../theme';
import { strings } from '../data/en/strings';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { Button } from './Button';
import { DoneCheck } from './DoneCheck';
import { PressableScale } from './PressableScale';

export type DeadlineCardData = {
  key: string;
  courseName: string;
  title: string;
  dueLine: string;
};

type Props = {
  item: DeadlineCardData;
  /** The big card at the top of the screen, with the View assignment button. */
  hero?: boolean;
  /** Show the due line in the accent colour (only the most urgent one). */
  urgent?: boolean;
  onDone: (key: string) => void;
  /** Opens the assignment inside noodle. Left out when there's nothing to open (a date with no course). */
  onOpen?: (key: string) => void;
};

// Time for the tick to finish drawing before the card folds away.
const DONE_DELAY = 380;

export function DeadlineCard({ item, hero, urgent, onDone, onOpen }: Props) {
  const c = useColors();
  const t = strings.home;
  const [checked, setChecked] = useState(false);
  const swipeRef = useRef<SwipeableMethods>(null);

  const complete = () => {
    if (checked) return;
    setChecked(true);
    haptic.success();
    setTimeout(() => onDone(item.key), DONE_DELAY);
  };

  const card = (
    // The card itself is not a button: its text opens the assignment, and the check and
    // "View assignment" are separate controls, so screen readers can reach each one.
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }, hero && styles.heroCard]}>
      <View style={styles.top}>
        <PressableScale
          accessibilityRole={onOpen ? 'link' : 'text'}
          accessibilityLabel={[item.courseName, item.title, item.dueLine].filter(Boolean).join('. ')}
          accessibilityHint={onOpen && t.viewAssignment}
          disabled={!onOpen}
          onPress={() => onOpen?.(item.key)}
          pressedScale={0.98}
          haptics="none"
          style={styles.texts}
        >
          {!!item.courseName && (
            <AppText variant="label" numberOfLines={1} style={styles.course}>
              {item.courseName}
            </AppText>
          )}
          <AppText variant={hero ? 'cardHero' : 'card'} numberOfLines={3}>
            {item.title}
          </AppText>
          <AppText variant={urgent ? 'bodyStrong' : 'body'} tone={urgent ? 'accent' : 'muted'}>
            {item.dueLine}
          </AppText>
        </PressableScale>
        <DoneCheck checked={checked} onPress={complete} label={`${t.markDone}: ${item.title}`} />
      </View>
      {hero && onOpen && (
        <View style={styles.actions}>
          <Button label={t.viewAssignment} icon={FileText} size="sm" onPress={() => onOpen(item.key)} />
        </View>
      )}
    </View>
  );

  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      friction={1.6}
      rightThreshold={72}
      overshootRight={false}
      // Swiping from the end side (right in English, left in Arabic) marks it done.
      renderRightActions={() => <SwipeDone />}
      onSwipeableWillOpen={() => {
        haptic.tap();
        complete();
      }}
      containerStyle={styles.swipe}
    >
      {card}
    </ReanimatedSwipeable>
  );
}

function SwipeDone() {
  return (
    <View style={styles.swipeAction} accessibilityElementsHidden>
      <Check size={24} color={brand.ink} strokeWidth={3} />
      <AppText variant="bodyStrong" tone="onBrand">
        {strings.home.swipeDone}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  swipe: { borderRadius: radius.card, overflow: 'hidden' },
  card: { borderWidth: border.card, borderRadius: radius.card, padding: space.lg - 2, gap: space.md },
  heroCard: { paddingVertical: space.lg },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  texts: { flex: 1, gap: space.xs - 2 },
  course: { textTransform: 'uppercase' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  swipeAction: {
    width: 120,
    backgroundColor: brand.noodle,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xxs,
    borderRadius: radius.card,
    marginStart: space.xs,
  },
});
