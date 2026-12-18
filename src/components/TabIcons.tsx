import Svg, { Circle, Path } from 'react-native-svg';
import { brand, useColors } from '../theme';

export type TabIconProps = {
  /** The tab you're on: the main shape fills Noodle yellow and the lines turn ink. */
  active?: boolean;
  size?: number;
  /** Line colour when not active. Defaults to the muted text colour. */
  color?: string;
  strokeWidth?: number;
};

function useStroke(active: boolean, color?: string) {
  const c = useColors();
  // On yellow, lines are always ink (11.4:1), in light and dark mode.
  return active ? brand.ink : (color ?? c.text);
}

const svgProps = { viewBox: '0 0 24 24', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Due: a clock. From the brand canvas tab bar. */
export function DueIcon({ active = false, size = 28, color, strokeWidth = 2 }: TabIconProps) {
  const stroke = useStroke(active, color);
  return (
    <Svg width={size} height={size} {...svgProps} stroke={stroke} strokeWidth={strokeWidth}>
      <Circle cx={12} cy={12} r={8.5} fill={active ? brand.noodle : 'none'} />
      <Path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

/** Settings: a dial with rays. From the brand canvas tab bar. */
export function SettingsIcon({ active = false, size = 28, color, strokeWidth = 2 }: TabIconProps) {
  const stroke = useStroke(active, color);
  return (
    <Svg width={size} height={size} {...svgProps} stroke={stroke} strokeWidth={strokeWidth}>
      <Circle cx={12} cy={12} r={active ? 4 : 3} fill={active ? brand.noodle : 'none'} />
      <Path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" />
    </Svg>
  );
}
