import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronRight, LogOut, Megaphone, MessageSquareWarning, ShieldCheck } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { PressableScale } from '../../components/PressableScale';
import { RemindersSettings } from '../../components/RemindersSettings';
import { strings } from '../../data/en/strings';
import { useDoctors } from '../../doctors/store';
import { appVersion } from '../../report/about';
import { border, radius, space, useColors } from '../../theme';
import { useRtlIcon } from '../../utils/rtl';
import { useGutter } from '../../hooks/useGutter';

const LINKS = [
  { href: '/doctors', Icon: Megaphone, words: { title: strings.doctors.setting.title, detail: null } },
  { href: '/report', Icon: MessageSquareWarning, words: strings.report },
  { href: '/privacy', Icon: ShieldCheck, words: strings.privacy },
] as const;

/** The Settings tab: who you're signed in as, reminders, and log out. */
export default function Settings() {
  const t = strings.account;
  const c = useColors();
  const g = useGutter();
  const { user, demo, signOut } = useAuth();
  const leaving = demo
    ? { button: strings.demo.leave, note: strings.demo.leaveNote, title: strings.demo.confirmTitle, body: strings.demo.confirmBody, yes: strings.demo.confirmYes }
    : { button: t.logout, note: t.logoutNote, title: t.confirmTitle, body: t.confirmBody, yes: t.confirmYes };
  const forward = useRtlIcon();
  const reading = useDoctors().on ? strings.doctors.setting.on : strings.doctors.setting.off;
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await signOut(); // the app then returns to the welcome screen by itself
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (Platform.OS === 'web') return void logout(); // web has no native confirm dialog
    Alert.alert(leaving.title, leaving.body, [
      { text: t.confirmNo, style: 'cancel' },
      { text: leaving.yes, style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.scroll, g(space.lg)]} showsVerticalScrollIndicator={false}>
        <AppText variant="title" accessibilityRole="header">
          {t.title}
        </AppText>

        <View style={styles.who}>
          <AppText variant="body" tone="muted">
            {t.signedInAs}
          </AppText>
          <AppText variant="section">{user?.fullname ?? t.unknownName}</AppText>
          {user?.sitename ? (
            <AppText variant="body" tone="muted">
              {user.sitename}
            </AppText>
          ) : null}
        </View>

        <RemindersSettings />

        <View style={styles.section}>
          <AppText variant="section" accessibilityRole="header">
            {t.help}
          </AppText>
          <View style={[styles.list, { borderColor: c.line, backgroundColor: c.surface }]}>
            {LINKS.map(({ href, Icon, words }, i) => (
              <PressableScale
                key={href}
                accessibilityRole="button"
                accessibilityLabel={`${words.title}. ${words.detail ?? reading}`}
                onPress={() => router.push(href)}
                pressedScale={0.98}
                style={[styles.row, i > 0 && { borderTopWidth: 1, borderColor: c.skeleton }]}
              >
                <Icon size={22} color={c.text} strokeWidth={2} />
                <View style={styles.rowText}>
                  <AppText variant="bodyStrong">{words.title}</AppText>
                  <AppText variant="small" tone="muted">
                    {words.detail ?? reading}
                  </AppText>
                </View>
                <ChevronRight size={20} color={c.text} strokeWidth={2.25} style={forward} />
              </PressableScale>
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <AppText variant="small" tone="muted">
            {leaving.note}
          </AppText>
          <Button label={leaving.button} icon={LogOut} variant="secondary" onPress={confirm} loading={busy} fullWidth />
        </View>
        <View style={styles.who}>
          <AppText variant="small" tone="muted">
            {strings.unofficial}
          </AppText>
          <AppText variant="small" tone="muted">
            {t.version(appVersion)}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xxl, gap: space.xxl },
  who: { gap: space.xs },
  footer: { gap: space.sm },
  section: { gap: space.md },
  list: { borderWidth: border.card, borderRadius: radius.card, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm, minHeight: 64 },
  rowText: { flex: 1, gap: 2 },
});
