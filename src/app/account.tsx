import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, X } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { RemindersSettings } from '../components/RemindersSettings';
import { strings } from '../data/en/strings';
import { space, useColors } from '../theme';

export default function Account() {
  const t = strings.account;
  const c = useColors();
  const { user, signOut } = useAuth();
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
    Alert.alert(t.confirmTitle, t.confirmBody, [
      { text: t.confirmNo, style: 'cancel' },
      { text: t.confirmYes, style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={styles.bar}>
        <AppText variant="section" accessibilityRole="header">
          {t.title}
        </AppText>
        <IconButton icon={X} label={t.close} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.who}>
          <AppText variant="body" tone="muted">
            {t.signedInAs}
          </AppText>
          <AppText variant="title">{user?.fullname ?? t.unknownName}</AppText>
          {user?.sitename ? (
            <AppText variant="body" tone="muted">
              {user.sitename}
            </AppText>
          ) : null}
        </View>

        <RemindersSettings />
      </ScrollView>

      {/* Bottom of the screen, within thumb reach */}
      <View style={styles.footer}>
        <AppText variant="small" tone="muted">
          {t.logoutNote}
        </AppText>
        <Button label={t.logout} icon={LogOut} variant="secondary" onPress={confirm} loading={busy} fullWidth />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.lg },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.md, marginEnd: -space.sm },
  scroll: { paddingVertical: space.xl, gap: space.xxl },
  who: { gap: space.xs },
  footer: { gap: space.sm, paddingTop: space.md, paddingBottom: space.lg },
});
