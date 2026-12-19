import { StyleSheet, View } from 'react-native';
import { strings } from '../data/en/strings';
import { brand, radius, space, useColors } from '../theme';
import { AppText } from './AppText';

/** "Ask noodle" with a yellow AI tag, so it's always clear who's talking. */
export function AskTitle({ color }: { color?: string }) {
  const c = useColors();
  const t = strings.ask;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={`${t.title}, ${t.ai}`}>
      <AppText variant="card" style={{ color: color ?? c.text }}>
        {t.title}
      </AppText>
      <View style={styles.tag}>
        <AppText variant="label" tone="onBrand">
          {t.ai}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  tag: { backgroundColor: brand.noodle, borderRadius: radius.chip, paddingHorizontal: space.xs, paddingVertical: 2 },
});
