import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { RefreshCw } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { space } from '../../theme';
import { AppText } from '../AppText';
import { Button } from '../Button';

/** "Sign-in didn't finish", the reason, and Try again. Shared by both logins. */
export function SignInError({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  const t = strings.signIn;
  return (
    <View style={styles.error}>
      <AppText variant="section" accessibilityRole="header">
        {t.errorTitle}
      </AppText>
      <AppText variant="body" tone="muted" accessibilityLiveRegion="polite">
        {message ?? t.errors.generic}
      </AppText>
      <Button label={t.retry} icon={RefreshCw} onPress={onRetry} />
      <Button label={strings.report.title} variant="ghost" onPress={() => router.push({ pathname: '/report', params: { where: 'signIn' } })} />
    </View>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, justifyContent: 'center', padding: space.xl, gap: space.md, alignItems: 'flex-start' },
});
