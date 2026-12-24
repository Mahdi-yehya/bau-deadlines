import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { SheetScreen } from '../components/SheetScreen';
import { PRIVACY_URL } from '../config';
import { strings } from '../data/en/strings';
import { setReading, useDoctors } from '../doctors/store';
import { openLink } from '../files/files';
import { checkMaterial } from '../material/store';
import { space } from '../theme';
import { haptic } from '../utils/haptics';

/**
 * Read announcements: what it does, what gets sent, and the switch. With `info`, opened from the
 * setup question, only the explanation: the answer belongs on that screen.
 */
export default function Doctors() {
  const t = strings.doctors.permission;
  const { token, user, demo } = useAuth();
  const { on, loaded } = useDoctors();
  const info = useLocalSearchParams<{ info?: string }>().info === '1';

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const turnOn = async () => {
    haptic.success();
    await setReading(true);
    if (token) checkMaterial(token, user?.userid ?? null).catch(() => {}); // read what's already there
    close();
  };
  const turnOff = async () => {
    haptic.select();
    await setReading(false);
    close();
  };

  return (
    <SheetScreen title={t.title} intro={t.intro}>
      {(demo ? [...t.demo, ...t.sections] : t.sections).map((s) => (
        <View key={s.title} style={styles.section}>
          <AppText variant="card" accessibilityRole="header">
            {s.title}
          </AppText>
          {s.body.map((p) => (
            <AppText key={p}>{p}</AppText>
          ))}
        </View>
      ))}
      <Button label={strings.privacy.policy} icon={ExternalLink} variant="secondary" onPress={() => void openLink(PRIVACY_URL)} fullWidth />
      {loaded && !info && (
        <View style={styles.section}>
          {on ? (
            <Button label={t.turnOff} variant="secondary" onPress={turnOff} fullWidth />
          ) : (
            <Button label={t.turnOn} onPress={turnOn} fullWidth />
          )}
          <AppText variant="small" tone="muted">
            {on ? (demo ? t.demoOffNote : t.offNote) : t.onNote}
          </AppText>
        </View>
      )}
    </SheetScreen>
  );
}

const styles = StyleSheet.create({ section: { gap: space.xs } });
