import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Backpack, CalendarX2, ListChecks, Megaphone } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { strings } from '../data/en/strings';
import { setReading } from '../doctors/store';
import { useGutter } from '../hooks/useGutter';
import { checkMaterial } from '../material/store';
import { border, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { Button } from './Button';

const ICONS = [ListChecks, CalendarX2, Backpack];

/**
 * Asks once whether AI may read announcements. Nothing is sent before "Turn on", and what gets
 * sent is on this screen, above the button: Apple requires a clear yes for sharing with an AI service.
 */
export function AnnouncementsStep({ onDone }: { onDone: () => void }) {
  const t = strings.doctors.step;
  const c = useColors();
  const g = useGutter();
  const { token, user, demo } = useAuth();
  const [busy, setBusy] = useState(false);

  const answer = async (yes: boolean) => {
    if (busy) return;
    setBusy(true);
    await setReading(yes);
    if (yes) {
      haptic.success();
      if (token) checkMaterial(token, user?.userid ?? null).catch(() => {}); // read what's already there
    }
    onDone();
  };

  const enter = (i: number) => FadeInDown.delay(80 + i * motion.stagger * 2).duration(motion.enter);

  return (
    <View style={[styles.screen, g(space.lg)]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.top} alwaysBounceVertical={false} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)} style={[styles.badge, { backgroundColor: c.brand }]}>
          <Megaphone size={32} color={c.onBrand} strokeWidth={2.25} />
        </Animated.View>
        <Animated.View entering={enter(1)} style={styles.texts}>
          <AppText variant="title" accessibilityRole="header">
            {t.title}
          </AppText>
          <AppText variant="lead" tone="muted">
            {t.body}
          </AppText>
        </Animated.View>
        <Animated.View entering={enter(2)} style={[styles.list, { borderColor: c.line, backgroundColor: c.surface }]}>
          {t.finds.map((label, i) => {
            const Icon = ICONS[i];
            return (
              <View key={label} style={[styles.row, i > 0 && { borderTopWidth: 1, borderColor: c.skeleton }]}>
                <Icon size={22} color={c.text} strokeWidth={2.25} />
                <AppText variant="bodyStrong" style={styles.rowLabel}>
                  {label}
                </AppText>
              </View>
            );
          })}
        </Animated.View>
      </ScrollView>

      <Animated.View entering={enter(3)} style={styles.bottom}>
        <AppText variant="small">{demo ? t.sentDemo : t.sent}</AppText>
        <Button label={t.details} variant="ghost" size="sm" onPress={() => router.push({ pathname: '/doctors', params: { info: '1' } })} />
        <Button label={t.turnOn} onPress={() => answer(true)} loading={busy} fullWidth />
        <Button label={t.notNow} variant="ghost" onPress={() => answer(false)} fullWidth />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.lg },
  scroll: { flex: 1 },
  top: { flexGrow: 1, justifyContent: 'center', gap: space.xl, paddingVertical: space.sm },
  badge: { width: 64, height: 64, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  texts: { gap: space.sm },
  list: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, minHeight: 56 },
  rowLabel: { flex: 1 },
  bottom: { gap: space.sm, paddingBottom: space.md },
});
