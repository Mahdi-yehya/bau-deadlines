import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LockKeyhole } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Wordmark } from '../components/Wordmark';
import { strings } from '../data/en/strings';
import { brand, motion, space } from '../theme';
import { useGutter } from '../hooks/useGutter';

export default function Welcome() {
  const { startDemo } = useAuth();
  const t = strings.welcome;
  const g = useGutter();
  const enter = (i: number) => FadeInDown.delay(120 + i * motion.stagger * 2).duration(motion.enter);

  return (
    <SafeAreaView style={styles.screen}>
      {/* Big yellow brand surface in both light and dark mode */}
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.page, g(space.xl)]} alwaysBounceVertical={false} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <Animated.View entering={enter(0)}>
            <Wordmark size={64} color={brand.ink} />
          </Animated.View>
          <Animated.View entering={enter(1)}>
            <AppText variant="title" tone="onBrand" accessibilityRole="header">
              {t.tagline}
            </AppText>
          </Animated.View>
        </View>

        {/* Everything you tap sits in the bottom half, within thumb reach */}
        <Animated.View entering={enter(2)} style={styles.bottom}>
          <View style={styles.trust}>
            <LockKeyhole size={20} color={brand.ink} strokeWidth={2.25} />
            <AppText variant="body" tone="onBrand" style={styles.trustText}>
              {t.trust}
            </AppText>
          </View>
          {/* Main button in Deadline blue: white text on it is 5.2:1, and the button
              stands out from the yellow at 3.3:1 (shapes need 3:1) */}
          <Button label={t.button} onPress={() => router.push('/sign-in')} fullWidth scheme="light" />
          <Button label={t.demo} variant="secondary" onPress={startDemo} fullWidth scheme="light" />
          <Button label={strings.privacy.link} variant="ghost" size="sm" onPress={() => router.push('/privacy')} fullWidth scheme="light" />
          <AppText variant="small" tone="onBrand" style={styles.unofficial}>
            {strings.unofficial}
          </AppText>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: brand.noodle },
  page: { flexGrow: 1, paddingHorizontal: space.xl },
  top: { flexGrow: 1, paddingVertical: space.lg, justifyContent: 'center', gap: space.xl },
  bottom: { gap: space.sm, paddingBottom: space.md },
  trust: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', marginBottom: space.xs },
  trustText: { flex: 1 },
  unofficial: { textAlign: 'center' },
});
