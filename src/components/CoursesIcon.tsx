import Svg, { Path, Rect } from 'react-native-svg';
import { brand, useColors } from '../theme';

type Props = {
  /** The tab or page you're on: the notebook fills Noodle yellow. */
  active?: boolean;
  size?: number;
  /** Line colour when not active. Defaults to the text colour (ink in light mode, paper in dark). */
  color?: string;
  strokeWidth?: number;
};

/**
 * noodle's own Courses icon (brand canvas, option A): a course notebook whose spine is a
 * wavy noodle. Same rules as the logo: rounded ink lines, one noodle wiggle.
 * Decorative: the button around it carries the label for screen readers.
 */
export function CoursesIcon({ active = false, size = 26, color, strokeWidth = 2 }: Props) {
  const c = useColors();
  // When filled, lines stay ink so they read on yellow (11.4:1), in light and dark mode.
  const stroke = active ? brand.ink : (color ?? c.text);
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Rect x={5} y={2.75} width={14.5} height={18.5} rx={3.25} fill={active ? brand.noodle : 'none'} />
      <Path d="M9.2 3.2 C7.8 5.8 10.6 7.4 9.2 10 S7.8 14.4 9.2 17 S10.4 19.8 9.2 20.8" />
      <Path d="M12.8 8.25h3.4M12.8 12h3.4" />
    </Svg>
  );
}
