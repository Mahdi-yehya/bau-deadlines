import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { space, useColors } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

/** A screen that slides up over whatever you were doing: close button, big title, scrolling content. */
export function SheetScreen({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={styles.bar}>
        <IconButton icon={X} label={strings.account.close} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>
        <View style={styles.head}>
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {intro ? (
            <AppText variant="body" tone="muted">
              {intro}
            </AppText>
          ) : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', justifyContent: 'flex-end', paddingEnd: space.xs, paddingTop: space.xs },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxxl, gap: space.xxl },
  head: { gap: space.xs },
});
