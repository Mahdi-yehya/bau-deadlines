import { StyleSheet, View } from 'react-native';
import { strings } from '../data/en/strings';
import { brand, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { NoodleN } from './NoodleN';
import { NoodleWorking } from './NoodleWorking';

type Props = {
  color?: string;
  /** The n can take the brand yellow on dark surfaces. */
  nColor?: string;
  /** Shows the "AI" tag next to the name. */
  tag?: boolean;
  /** noodle is thinking: the n keeps drawing itself and the name says so. */
  thinking?: boolean;
};

/** Who's speaking: the noodly n, the name, and an AI tag. */
export function NoodleName({ color, nColor, tag = false, thinking = false }: Props) {
  const c = useColors();
  const t = strings.ask;
  const ink = color ?? c.text;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={thinking ? t.thinkingA11y : tag ? `${t.noodle} ${t.ai}` : t.noodle}
      accessibilityLiveRegion={thinking ? 'polite' : 'none'}
    >
      {thinking ? <NoodleWorking size={18} color={nColor ?? ink} /> : <NoodleN size={18} color={nColor ?? ink} />}
      <AppText variant="card" style={{ color: ink }}>
        {thinking ? t.thinking : t.noodle}
      </AppText>
      {tag && (
        <View style={styles.tag}>
          <AppText variant="label" tone="onBrand">
            {t.ai}
          </AppText>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  tag: { backgroundColor: brand.noodle, borderRadius: radius.chip, paddingHorizontal: space.xs, paddingVertical: 2 },
});
