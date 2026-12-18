import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { border, darkColors, lightColors, minTap, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

type Props = {
  label: string;
  onPress: () => void;
  /** primary = the one main action on a screen (Deadline blue). */
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  icon?: LucideIcon;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
  /** Force one colour scheme, for buttons that always sit on the yellow brand surface. */
  scheme?: 'light' | 'dark';
};

export function Button({ label, onPress, variant = 'primary', size = 'md', icon: Icon, loading, disabled, fullWidth, accessibilityHint, scheme }: Props) {
  const themed = useColors();
  const c = scheme === 'light' ? lightColors : scheme === 'dark' ? darkColors : themed;
  const isDisabled = disabled || loading;
  const fg = variant === 'primary' ? c.onAccent : c.text;
  const height = size === 'md' ? 56 : minTap;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.base,
        { minHeight: height, paddingHorizontal: size === 'md' ? space.xl : space.lg },
        variant === 'primary' && { backgroundColor: c.accent },
        variant === 'secondary' && { borderWidth: border.card, borderColor: c.line },
        fullWidth && styles.full,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {Icon && <Icon size={18} color={fg} strokeWidth={2.25} />}
          <AppText variant="button" style={{ color: fg }}>
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
  full: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  disabled: { opacity: 0.5 },
});
