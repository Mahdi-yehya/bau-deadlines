import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { space, useColors } from '../../theme';
import { useRtlIcon } from '../../utils/rtl';
import { AppText } from '../AppText';
import { IconButton } from '../IconButton';
import { useGutter } from '../../hooks/useGutter';

type Props = {
  title: string;
  /** Small line above the title, e.g. the course name. */
  kicker?: string;
  /** Line under the title, e.g. "Dr. Name · 2 h ago". */
  meta?: string;
  /** Shown above the title, e.g. the course's banner. */
  banner?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  children: ReactNode;
};

/** The frame every screen inside a course shares: back arrow, big title, scrolling content. */
export function SubScreen({ title, kicker, meta, banner, refreshing = false, onRefresh, children }: Props) {
  const c = useColors();
  const g = useGutter();
  const back = useRtlIcon();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={[styles.bar, g(space.sm)]}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, g(space.lg)]}
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} colors={[c.accent]} /> : undefined}
      >
        <View style={styles.head}>
          {banner}
          {kicker ? (
            <AppText variant="label" tone="muted" numberOfLines={2}>
              {kicker.toUpperCase()}
            </AppText>
          ) : null}
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {meta ? (
            <AppText variant="body" tone="muted">
              {meta}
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
  bar: { paddingHorizontal: space.sm, paddingTop: space.xs },
  content: { paddingHorizontal: space.lg, paddingBottom: 80, flexGrow: 1, gap: space.xl },
  head: { gap: space.xs, marginTop: space.xs },
});
