import { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, Switch, View } from 'react-native';
import { BellOff, GraduationCap, Inbox, Send } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { startBackgroundRefresh } from '../reminders/backgroundRefresh';
import {
  getPermission,
  openPhoneSettings,
  requestPermission,
  sendTestReminder,
  syncReminders,
  type PermissionState,
} from '../reminders/notifications';
import type { ReminderKind } from '../reminders/plan';
import { loadPrefs, savePrefs, type StoredReminderPrefs } from '../reminders/prefs';
import { border, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { Button } from './Button';
import { ReminderKindIcon } from './ReminderKindIcon';

const KINDS: ReminderKind[] = ['dayBefore', 'dueDay', 'threeHours'];

/** Account → Reminders: one switch per reminder time, and a way back in if notifications are off. */
export function RemindersSettings() {
  const t = strings.reminders;
  const c = useColors();
  const [prefs, setPrefs] = useState<StoredReminderPrefs | null>(null);
  const [permission, setPermission] = useState<PermissionState | null>(null);
  const [testMessage, setTestMessage] = useState<string | null>(null);

  const refreshPermission = useCallback(() => {
    getPermission().then(setPermission);
  }, []);

  useEffect(() => {
    loadPrefs().then(setPrefs);
    refreshPermission();
    // Coming back from the phone's Settings: check again, and reschedule if it's now allowed.
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        refreshPermission();
        syncReminders();
      }
    });
    return () => sub.remove();
  }, [refreshPermission]);

  const toggleAlert = async (key: 'newMaterial' | 'grades', value: boolean) => {
    haptic.select();
    setPrefs((p) => (p ? { ...p, [key]: value } : p));
    await savePrefs({ [key]: value });
  };

  const toggle = async (kind: ReminderKind, value: boolean) => {
    haptic.select();
    setPrefs((p) => (p ? { ...p, [kind]: value } : p));
    await savePrefs({ [kind]: value });
    await syncReminders();
  };

  const allow = async () => {
    const next = await requestPermission();
    setPermission(next);
    if (next.granted) {
      haptic.success();
      await syncReminders();
      await startBackgroundRefresh();
    }
  };

  const sendTest = async () => {
    haptic.tap();
    const sent = await sendTestReminder();
    setTestMessage(sent ? t.test.sent : t.test.blocked);
    refreshPermission();
  };

  if (!prefs || !permission) return null;
  const off = !permission.granted;

  return (
    <View style={styles.section}>
      <AppText variant="section" accessibilityRole="header">
        {t.section}
      </AppText>

      {off && (
        <View style={[styles.offCard, { borderColor: c.line }]}>
          <View style={styles.offHead}>
            <BellOff size={20} color={c.text} strokeWidth={2.25} />
            <AppText variant="bodyStrong">{t.off.title}</AppText>
          </View>
          <AppText variant="body" tone="muted">
            {permission.canAskAgain ? t.off.askBody : t.off.settingsBody}
          </AppText>
          <Button
            label={permission.canAskAgain ? t.off.allow : t.off.openSettings}
            size="sm"
            onPress={permission.canAskAgain ? allow : openPhoneSettings}
          />
        </View>
      )}

      <View style={[styles.list, { borderColor: c.line, backgroundColor: c.surface }, off && styles.dimmed]}>
        {KINDS.map((kind, i) => (
          <View key={kind} style={[styles.row, i > 0 && { borderTopWidth: 1, borderColor: c.skeleton }]}>
            <ReminderKindIcon kind={kind} />
            <View style={styles.rowText}>
              <AppText variant="bodyStrong">{t.kinds[kind].label}</AppText>
              <AppText variant="small" tone="muted">
                {t.kinds[kind].detail}
              </AppText>
            </View>
            <Switch
              value={prefs[kind]}
              onValueChange={(v) => toggle(kind, v)}
              disabled={off}
              accessibilityLabel={`${t.kinds[kind].label}, ${t.kinds[kind].detail}`}
              trackColor={{ false: c.skeleton, true: c.accent }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={c.skeleton}
              style={styles.switch}
            />
          </View>
        ))}
        {(
          [
            { key: 'newMaterial', Icon: Inbox, words: strings.material.setting },
            { key: 'grades', Icon: GraduationCap, words: strings.material.gradeSetting },
          ] as const
        ).map(({ key, Icon, words }) => (
          <View key={key} style={[styles.row, { borderTopWidth: 1, borderColor: c.skeleton }]}>
            <Icon size={22} color={c.text} strokeWidth={2} />
            <View style={styles.rowText}>
              <AppText variant="bodyStrong">{words.label}</AppText>
              <AppText variant="small" tone="muted">
                {words.detail}
              </AppText>
            </View>
            <Switch
              value={prefs[key]}
              onValueChange={(v) => toggleAlert(key, v)}
              disabled={off}
              accessibilityLabel={`${words.label}, ${words.detail}`}
              trackColor={{ false: c.skeleton, true: c.accent }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={c.skeleton}
              style={styles.switch}
            />
          </View>
        ))}
      </View>

      {/* Temporary: only in development builds, never in a store release */}
      {__DEV__ && (
        <View style={styles.test}>
          <Button label={t.test.button} icon={Send} variant="secondary" size="sm" onPress={sendTest} />
          <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
            {testMessage ?? t.test.devOnly}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.md },
  offCard: { borderWidth: border.card, borderRadius: radius.card, padding: space.lg, gap: space.sm, alignItems: 'flex-start' },
  offHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  list: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  dimmed: { opacity: 0.55 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm, minHeight: 64 },
  switch: { alignSelf: 'center' }, // iOS puts it at the top of the row otherwise
  rowText: { flex: 1, gap: 2 },
  test: { gap: space.xs, alignItems: 'flex-start' },
});
