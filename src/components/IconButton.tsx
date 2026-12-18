import { StyleSheet } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { minTap, useColors } from '../theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: LucideIcon;
  label: string; // read by screen readers, since the button has no visible text
  onPress: () => void;
  color?: string;
};

export function IconButton({ icon: Icon, label, onPress, color }: Props) {
  const c = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      pressedScale={0.9}
      style={styles.base}
    >
      <Icon size={26} color={color ?? c.text} strokeWidth={2.25} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { width: minTap, height: minTap, alignItems: 'center', justifyContent: 'center', borderRadius: minTap / 2 },
});
