import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BellRing } from 'lucide-react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { ReminderKindIcon } from './ReminderKindIcon';
import { strings } from '../data/en/strings';
import { startBackgroundRefresh } from '../reminders/backgroundRefresh';
import { requestPermission, syncReminders } from '../reminders/notifications';
import { savePrefs } from '../reminders/prefs';
import type { ReminderKind } from '../reminders/plan';
import { border, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useGutter } from '../hooks/useGutter';

const KINDS: ReminderKind[] = ['dayBefore', 'dueDay', 'threeHours'];

/**
 * The reminders step of the first-time guide: explains them, then shows the system prompt.
 * Asking here (not on launch) means students know why noodle wants to notify them.
 */
export function RemindersStep({ onDone }: { onDone: () => void }) {
  const t = strings.reminders;
  const c = useColors();
  const g = useGutter();
  const [busy, setBusy] = useState(false);

  const turnOn = async () => {
    setBusy(true);
    try {
      await savePrefs({ introSeen: true });
      const permission = await requestPermission();
      if (permission.granted) {
        haptic.success();
        await syncReminders();
        await startBackgroundRefresh();
      }
    } finally {
      setBusy(false);
      onDone();
    }
  };

  const notNow = async () => {
    await savePrefs({ introSeen: true });
    onDone();
  };

  const enter = (i: number) => FadeInDown.delay(80 + i * motion.stagger * 2).duration(motion.enter);

  return (
    <View style={[styles.screen, g(space.lg)]}>
      {/* Scrolls on small phones and with large text; the buttons stay put */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.top} alwaysBounceVertical={false} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)} style={[styles.bell, { backgroundColor: c.brand }]}>
          <BellRing size={32} color={c.onBrand} strokeWidth={2.25} />
        </Animated.View>
        <Animated.View entering={enter(1)} style={styles.texts}>
          <AppText variant="title" accessibilityRole="header">
            {t.intro.title}
          </AppText>
          <AppText variant="lead" tone="muted">
            {t.intro.body}
          </AppText>
        </Animated.View>

        <Animated.View entering={enter(2)} style={[styles.list, { borderColor: c.line, backgroundColor: c.surface }]}>
          {KINDS.map((kind, i) => (
            <View key={kind} style={[styles.row, i > 0 && { borderTopWidth: 1, borderColor: c.skeleton }]}>
              <ReminderKindIcon kind={kind} />
              <AppText variant="bodyStrong" style={styles.rowLabel}>
                {t.kinds[kind].label}
              </AppText>
              <AppText variant="body" tone="muted">
                {t.kinds[kind].detail}
              </AppText>
            </View>
          ))}
        </Animated.View>
      </ScrollView>

      {/* Both actions within thumb reach */}
      <Animated.View entering={enter(3)} style={styles.bottom}>
        <AppText variant="small" tone="muted">
          {t.intro.note}
        </AppText>
        <Button label={t.intro.turnOn} onPress={turnOn} loading={busy} fullWidth />
        <Button label={t.intro.notNow} variant="ghost" onPress={notNow} fullWidth />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.lg },
  scroll: { flex: 1 },
  top: { flexGrow: 1, justifyContent: 'center', gap: space.xl, paddingVertical: space.sm },
  bell: { width: 64, height: 64, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  texts: { gap: space.sm },
  list: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, minHeight: 56 },
  rowLabel: { flex: 1 },
  bottom: { gap: space.sm, paddingBottom: space.md },
});
