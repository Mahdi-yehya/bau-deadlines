import { StyleSheet, View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { minTap, radius, space, useColors } from '../../theme';
import { AppText } from '../AppText';
import { IconButton } from '../IconButton';

type Props = { name: string; detail: string; value: string; canLess: boolean; canMore: boolean; onLess: () => void; onMore: () => void };

/** Credits without a fixed course (university requirements, science electives): counted by hand. */
export function CreditStepper({ name, detail, value, canLess, canMore, onLess, onMore }: Props) {
  const c = useColors();
  const t = strings.plan.blocks;
  return (
    <View style={[styles.row, { borderColor: c.skeleton }]}>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{name}</AppText>
        <AppText variant="small" tone="muted">
          {detail}
        </AppText>
        <AppText variant="label" accessibilityLiveRegion="polite">
          {value}
        </AppText>
      </View>
      <View style={!canLess && styles.off}>
        <IconButton icon={Minus} label={t.less(name)} onPress={() => canLess && onLess()} />
      </View>
      <View style={!canMore && styles.off}>
        <IconButton icon={Plus} label={t.more(name)} onPress={() => canMore && onMore()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: minTap + space.lg, borderWidth: 2, borderRadius: radius.tile, paddingVertical: space.sm, paddingStart: space.md, paddingEnd: space.xxs },
  text: { flex: 1, gap: 2 },
  off: { opacity: 0.3 },
});
