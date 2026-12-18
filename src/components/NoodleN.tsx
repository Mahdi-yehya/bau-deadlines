import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

/**
 * The noodly n from the app icon (assets/brand/noodle-n.svg), as a standalone mark:
 * same strokes, but the tail curls up inside the frame instead of running off the tile.
 */
export const N_PATH =
  'M317 778 C287 676 348 594 317 481 C317 358 399 297 512 297 C625 297 707 358 707 481 C707 614 645 686 707 799 S770 930 707 1010';
/** Measured length of N_PATH, so the stroke can draw itself from start to end. */
export const N_LENGTH = 1467;
/**
 * dashOffset that hides the whole stroke. A bit past N_LENGTH: at exactly N_LENGTH
 * the round cap would still show as a dot at the start of the path.
 */
export const N_HIDDEN = N_LENGTH + 8;
const VIEWBOX = '220 210 620 890';
const RATIO = 890 / 620;

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  /** Width in points; height follows the logo's shape. */
  size: number;
  color: string;
  /**
   * How much of the stroke is hidden, from N_HIDDEN (nothing drawn) to 0 (fully drawn).
   * -N_HIDDEN hides it from the start instead, so it "slurps" away along the path.
   */
  dashOffset?: SharedValue<number>;
};

export function NoodleN({ size, color, dashOffset }: Props) {
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: dashOffset ? dashOffset.value : 0 }));
  return (
    <Svg width={size} height={size * RATIO} viewBox={VIEWBOX}>
      <AnimatedPath
        d={N_PATH}
        fill="none"
        stroke={color}
        strokeWidth={154}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[N_LENGTH, N_LENGTH + 40]}
        animatedProps={animatedProps}
      />
    </Svg>
  );
}
