import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { RefreshCw } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { space } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Scene, type SceneName } from './Scene';

type Props = {
  scene: SceneName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  /** On error screens: offers "Report a problem", with this screen already picked. */
  report?: keyof typeof strings.report.places;
};

/** Friendly empty state and clear error state, both with a scene that fits the screen. */
export function StateMessage({ scene, title, body, actionLabel, onAction, report }: Props) {
  return (
    <Animated.View entering={FadeIn.duration(320)} style={styles.wrap}>
      <Scene name={scene} />
      <View style={styles.text}>
        <AppText variant="section" style={styles.center} accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="body" tone="muted" style={styles.center}>
          {body}
        </AppText>
      </View>
      {actionLabel && onAction && <Button label={actionLabel} onPress={onAction} variant="secondary" icon={RefreshCw} />}
      {report && <Button label={strings.report.title} variant="ghost" size="sm" onPress={() => router.push({ pathname: '/report', params: { where: report } })} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: space.xl, paddingVertical: space.xxxl, paddingHorizontal: space.md },
  text: { gap: space.xs, alignItems: 'center' },
  center: { textAlign: 'center' },
});
