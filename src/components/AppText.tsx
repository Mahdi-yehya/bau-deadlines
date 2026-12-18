import { Text, type TextProps } from 'react-native';
import { type, useColors, type TypeVariant } from '../theme';

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: 'default' | 'muted' | 'accent' | 'onAccent' | 'onBrand';
};

/** All text in the app goes through this, so fonts and colours stay consistent. */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: Props) {
  const c = useColors();
  const color = {
    default: c.text,
    muted: c.textMuted,
    accent: c.accent,
    onAccent: c.onAccent,
    onBrand: c.onBrand,
  }[tone];
  // writingDirection follows the app language, so Arabic flows right-to-left later.
  return <Text {...rest} style={[type[variant], { color, textAlign: 'auto' }, style]} />;
}
