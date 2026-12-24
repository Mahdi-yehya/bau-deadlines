import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { SheetScreen } from '../components/SheetScreen';
import { strings } from '../data/en/strings';
import { setReading, useDoctors } from '../doctors/store';
import { checkMaterial } from '../material/store';
import { space } from '../theme';
import { haptic } from '../utils/haptics';

/** Permission to read announcements: what it does, what gets sent, and the switch. Off until a yes here. */
export default function Doctors() {
  const t = strings.doctors.permission;
  const { token, user, demo } = useAuth();
  const { on, loaded } = useDoctors();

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
      {(demo ? t.demo : t.sections).map((s) => (
        <View key={s.title} style={styles.section}>
          <AppText variant="card" accessibilityRole="header">
            {s.title}
          </AppText>
          {s.body.map((p) => (
            <AppText key={p}>{p}</AppText>
          ))}
        </View>
      ))}
      {loaded && (
        <View style={styles.section}>
          {on ? (
            <Button label={t.turnOff} variant="secondary" onPress={turnOff} fullWidth />
          ) : (
            <Button label={t.turnOn} onPress={turnOn} fullWidth />
          )}
          <AppText variant="small" tone="muted">
            {on ? t.offNote : t.onNote}
          </AppText>
        </View>
      )}
    </SheetScreen>
  );
}

const styles = StyleSheet.create({ section: { gap: space.xs } });
