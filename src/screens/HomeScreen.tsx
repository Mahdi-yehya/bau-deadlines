import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deleteAllData } from '../auth/storage';
import { Button } from '../components/Button';
import { strings } from '../data/en/strings';
import type { SiteInfo } from '../moodle/api';
import { colors, space } from '../theme';

type Props = { info: SiteInfo; onLoggedOut: () => void };

export function HomeScreen({ info, onLoggedOut }: Props) {
  const t = strings.home;
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await deleteAllData();
      onLoggedOut();
    } finally {
      setBusy(false);
    }
  };

  const confirmLogout = () =>
    Alert.alert(t.confirmTitle, t.confirmBody, [
      { text: t.confirmNo, style: 'cancel' },
      { text: t.confirmYes, style: 'destructive', onPress: logout },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.label}>{t.loggedInAs}</Text>
        <Text style={styles.name} accessibilityRole="header">
          {info.fullname}
        </Text>
        <Text style={styles.site}>{info.sitename}</Text>
      </View>
      <View style={styles.footer}>
        <Button label={t.logout} variant="danger" onPress={confirmLogout} loading={busy} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: space.lg },
  content: { flex: 1, justifyContent: 'center', gap: space.sm },
  label: { fontSize: 16, color: colors.muted },
  name: { fontSize: 32, lineHeight: 38, fontWeight: '800', color: colors.ink },
  site: { fontSize: 15, color: colors.muted },
  footer: { paddingBottom: space.lg },
});
