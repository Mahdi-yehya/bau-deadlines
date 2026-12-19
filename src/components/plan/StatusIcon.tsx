import { StyleSheet, View } from 'react-native';
import { Check, Lock } from 'lucide-react-native';
import type { Status } from '../../plan/rules';
import { brand, useColors } from '../../theme';

const SIZE = 28;

/** Where you are with a course. Shapes differ as well as colours, so it works without seeing colour. */
export function StatusIcon({ status }: { status: Status }) {
  const c = useColors();
  if (status === 'passed') {
    return (
      <View style={[styles.base, { backgroundColor: c.text, borderColor: c.text }]}>
        <Check size={16} color={c.background} strokeWidth={3.5} />
      </View>
    );
  }
  if (status === 'taking') {
    return (
      <View style={[styles.base, { backgroundColor: brand.noodle, borderColor: c.text }]}>
        <View style={[styles.dot, { backgroundColor: brand.ink }]} />
      </View>
    );
  }
  if (status === 'locked') {
    return (
      <View style={[styles.base, { backgroundColor: c.skeleton, borderColor: c.skeleton }]}>
        <Lock size={14} color={c.textMuted} strokeWidth={2.75} />
      </View>
    );
  }
  return <View style={[styles.base, { borderColor: c.text }]} />;
}

const styles = StyleSheet.create({
  base: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
