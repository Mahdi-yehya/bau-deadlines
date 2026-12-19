import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { MessageSquareWarning } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { SheetScreen } from '../components/SheetScreen';
import { strings } from '../data/en/strings';
import { space } from '../theme';

/** What noodle reads, what stays on the phone and what leaves it. Keep it true: src/data/en/strings.ts. */
export default function Privacy() {
  const t = strings.privacy;
  return (
    <SheetScreen title={t.title} intro={t.intro}>
      {t.sections.map((s) => (
        <View key={s.title} style={styles.section}>
          <AppText variant="card" accessibilityRole="header">
            {s.title}
          </AppText>
          {s.body.map((p) => (
            <AppText key={p}>{p}</AppText>
          ))}
        </View>
      ))}
      <View style={styles.section}>
        <Button label={t.ask} icon={MessageSquareWarning} variant="secondary" onPress={() => router.push('/report')} fullWidth />
        <AppText variant="small" tone="muted">
          {t.updated}
        </AppText>
      </View>
    </SheetScreen>
  );
}

const styles = StyleSheet.create({ section: { gap: space.xs } });
