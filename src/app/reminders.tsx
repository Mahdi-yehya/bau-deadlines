import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BellRing } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { ReminderKindIcon } from '../components/ReminderKindIcon';
import { strings } from '../data/en/strings';
import { startBackgroundRefresh } from '../reminders/backgroundRefresh';
import { requestPermission, syncReminders } from '../reminders/notifications';
import { savePrefs } from '../reminders/prefs';
import type { ReminderKind } from '../reminders/plan';
import { border, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';

const KINDS: ReminderKind[] = ['dayBefore', 'dueDay', 'threeHours'];

/**
 * Shown once, right after the first login: explains the reminders, then shows the system prompt.
 * Asking here (not on launch) means students know why noodle wants to notify them.
 */
export default function RemindersIntro() {
  const t = strings.reminders;
  const c = useColors();
  const [busy, setBusy] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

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
      close();
    }
  };

  const notNow = async () => {
    await savePrefs({ introSeen: true });
    close();
  };

  const enter = (i: number) => FadeInDown.delay(80 + i * motion.stagger * 2).duration(motion.enter);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={styles.top}>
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
      </View>

      {/* Both actions within thumb reach */}
      <Animated.View entering={enter(3)} style={styles.bottom}>
        <AppText variant="small" tone="muted">
          {t.intro.note}
        </AppText>
        <Button label={t.intro.turnOn} onPress={turnOn} loading={busy} fullWidth />
        <Button label={t.intro.notNow} variant="ghost" onPress={notNow} fullWidth />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.lg },
  top: { flex: 1, justifyContent: 'center', gap: space.xl },
  bell: { width: 64, height: 64, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  texts: { gap: space.sm },
  list: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, minHeight: 56 },
  rowLabel: { flex: 1 },
  bottom: { gap: space.sm, paddingBottom: space.md },
});
