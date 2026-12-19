import { StyleSheet, View } from 'react-native';
import { strings } from '../../data/en/strings';
import { border, brand, space, useColors } from '../../theme';
import { AppText } from '../AppText';

type Props = { passed: number; taking: number; total: number };

/** How far you are in the degree: passed is solid, this semester is yellow. */
export function PlanProgress({ passed, taking, total }: Props) {
  const c = useColors();
  const t = strings.plan.progress;
  const part = (n: number) => `${Math.min(100, (n / total) * 100)}%` as const;
  return (
    <View style={styles.wrap} accessible accessibilityRole="progressbar" accessibilityLabel={`${t.passed(passed, total)}. ${t.taking(taking)}`}>
      <View style={[styles.bar, { borderColor: c.line, backgroundColor: c.surface }]}>
        <View style={{ width: part(passed), backgroundColor: c.text }} />
        <View style={{ width: part(taking), backgroundColor: brand.noodle }} />
      </View>
      <View style={styles.words}>
        <AppText variant="label">{t.passed(passed, total)}</AppText>
        {taking > 0 && (
          <AppText variant="label" tone="muted">
            {t.taking(taking)}
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  bar: { height: 18, borderRadius: 9, borderWidth: border.card, overflow: 'hidden', flexDirection: 'row' },
  words: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: space.sm },
});
