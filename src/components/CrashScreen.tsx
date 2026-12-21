import { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { router, useSegments, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';
import { RefreshCw, Share2 } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { appVersion, phoneVersion } from '../report/about';
import { buildCrashReport } from '../report/crash';
import { border, space, useColors } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { NoodleGuy } from './NoodleGuy';
import { useGutter } from '../hooks/useGutter';

/** One screen broke. The rest of noodle still works, so there's a way back. */
export function ScreenCrash(props: ErrorBoundaryProps) {
  // The pattern ("course/[id]"), so the report never says which course.
  const segments: string[] = useSegments();
  const screen = segments.filter((s) => !s.startsWith('(')).join('/') || 'today';
  return <Crash {...props} screen={screen} back={!segments.includes('(tabs)')} />;
}

/** noodle broke before it could show any screen. */
export function AppCrash(props: ErrorBoundaryProps) {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {}); // it would cover this screen
  }, []);
  return <Crash {...props} />;
}

/** Says sorry, tries again, and offers a report. Nothing is sent unless the student shares it. */
function Crash({ error, retry, screen, back }: ErrorBoundaryProps & { screen?: string; back?: boolean }) {
  const t = strings.crash;
  const c = useColors();
  const g = useGutter();
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const message = buildCrashReport({ error, screen, app: appVersion, update: Updates.updateId ?? undefined, phone: phoneVersion() }, t.words);

  const send = async () => {
    try {
      const { action } = await Share.share({ message });
      if (action === Share.sharedAction) setResult(t.sent);
    } catch {
      setResult(strings.report.failed);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={[styles.content, g(space.lg)]}>
      <View style={styles.head}>
        <NoodleGuy mood="unplugged" size={96} />
        <AppText variant="section" accessibilityRole="header" style={styles.center}>
          {t.title}
        </AppText>
        <AppText variant="body" tone="muted" style={styles.center}>
          {t.body}
        </AppText>
      </View>

      <View style={styles.actions}>
        <Button label={t.retry} icon={RefreshCw} onPress={() => void retry()} fullWidth />
        {back && <Button label={t.back} variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} fullWidth />}
        {!open && <Button label={t.report} variant={back ? 'ghost' : 'secondary'} onPress={() => setOpen(true)} fullWidth />}
      </View>

      {open && (
        <View style={styles.report}>
          <AppText variant="bodyStrong">{strings.report.preview}</AppText>
          <View style={[styles.preview, { borderColor: c.brand }]}>
            <AppText variant="small" selectable>
              {message}
            </AppText>
          </View>
          <AppText variant="small" tone="muted">
            {t.never}
          </AppText>
          <Button label={strings.report.send} icon={Share2} variant="secondary" onPress={send} fullWidth />
          <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
            {result ?? strings.report.sendTo}
          </AppText>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // No safe-area helpers: when the whole app broke, what they need isn't there.
  content: { flexGrow: 1, justifyContent: 'center', gap: space.xxl, paddingHorizontal: space.lg, paddingTop: 80, paddingBottom: 120 },
  head: { alignItems: 'center', gap: space.sm },
  center: { textAlign: 'center' },
  actions: { gap: space.sm },
  report: { gap: space.sm },
  preview: { borderStartWidth: border.card * 2, paddingStart: space.md, paddingVertical: space.xs },
});
