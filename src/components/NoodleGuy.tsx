import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { brand } from '../theme';
import type { Mood } from '../today/today';
import { N_PATH } from './NoodleN';

const VIEWBOX = '150 120 740 1040';
const RATIO = 1040 / 740;
const BLINK_EVERY = 4000;
const BLINK_MS = 130;

/** His moods, plus the faces he only makes in the empty-screen scenes. */
export type Look = Mood | 'searching' | 'reading' | 'puzzled' | 'unplugged';

type Props = {
  mood: Look;
  /** Width in points; height follows his shape. */
  size: number;
  /** False holds him still, e.g. while the opening animation covers him. */
  moving?: boolean;
};

const line = { fill: 'none', stroke: brand.ink, strokeWidth: 26, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Eyes({ y, r = 32, shut }: { y: number; r?: number; shut: boolean }) {
  if (shut) return <Path d={`M415 ${y} H475 M550 ${y} H610`} {...line} />;
  return (
    <>
      <Circle cx={445} cy={y} r={r} fill={brand.ink} />
      <Circle cx={580} cy={y} r={r} fill={brand.ink} />
    </>
  );
}

function Face({ mood, shut }: { mood: Look; shut: boolean }) {
  switch (mood) {
    case 'hello':
      return (
        <>
          <Eyes y={284} shut={shut} />
          <Path d="M484 328 Q512 354 541 328" {...line} />
        </>
      );
    case 'thinking': // eyes up and to the side
      return (
        <>
          <G x={22} y={-6}>
            <Eyes y={284} r={28} shut={shut} />
          </G>
          <Path d="M502 338 H544" {...line} />
        </>
      );
    case 'happy':
      return (
        <>
          <Path d="M413 298 Q445 250 477 298 M548 298 Q580 250 612 298" {...line} />
          <Path d="M474 318 H550 Q544 362 512 362 Q480 362 474 318Z" fill={brand.ink} />
        </>
      );
    case 'worried': // raised brows and a drop of sweat
    case 'unplugged': // the same face without the drop: blue is kept for what's urgent
      return (
        <>
          <Eyes y={306} r={30} shut={shut} />
          <Path d="M412 260 L462 246 M563 246 L613 260 M486 350 Q512 326 539 350" {...line} />
          {mood === 'worried' && (
            <Path
              d="M822 250 C862 310 872 330 872 352 A50 50 0 0 1 772 352 C772 330 782 310 822 250Z"
              fill={brand.deadline}
              stroke={brand.paper}
              strokeWidth={12}
            />
          )}
        </>
      );
    case 'searching': // eyes on the magnifying glass
      return (
        <>
          <G x={22} y={2}>
            <Eyes y={284} r={30} shut={shut} />
          </G>
          <Path d="M502 338 H544" {...line} />
        </>
      );
    case 'reading': // eyes down on the page
      return (
        <>
          <G x={20} y={12}>
            <Eyes y={284} r={30} shut={shut} />
          </G>
          <Path d="M490 344 Q516 362 542 344" {...line} />
        </>
      );
    case 'puzzled':
      return (
        <>
          <G x={22} y={6}>
            <Eyes y={284} shut={shut} />
          </G>
          <Circle cx={520} cy={344} r={15} fill={brand.ink} />
        </>
      );
    case 'asleep':
      return (
        <>
          <Path d="M413 284 Q445 314 477 284 M548 284 Q580 314 612 284" {...line} />
          <Circle cx={512} cy={338} r={13} fill={brand.ink} />
        </>
      );
  }
}

/**
 * The walking n: noodle's logo with a face. He moves for a moment when you arrive or his mood
 * changes, then only blinks; he keeps moving only while thinking. With Reduce Motion on, only his
 * face changes. Decorative: the words next to him say the same thing to screen readers.
 */
export function NoodleGuy({ mood, size, moving = true }: Props) {
  const reduceMotion = useReducedMotion();
  const [shut, setShut] = useState(false);
  const turn = useSharedValue(0); // degrees
  const shift = useSharedValue(0); // share of his width, sideways
  const lift = useSharedValue(0); // share of his width, upwards
  const tall = useSharedValue(1);

  // Runs while this screen is in front, so he never moves behind another one.
  useFocusEffect(
    useCallback(() => {
      if (reduceMotion || !moving) return;
      const to = (v: number, ms: number) => withTiming(v, { duration: ms, easing: Easing.inOut(Easing.quad) });

      if (mood === 'hello' || mood === 'searching' || mood === 'reading' || mood === 'puzzled') turn.set(withRepeat(withSequence(to(-4, 450), to(4, 900), to(0, 450)), 3));
      if (mood === 'thinking') turn.set(withRepeat(withSequence(to(-4, 350), to(4, 700), to(0, 350)), -1));
      if (mood === 'worried' || mood === 'unplugged') shift.set(withRepeat(withSequence(to(-0.015, 70), to(0.015, 140), to(0, 70)), 8));
      if (mood === 'asleep') tall.set(withRepeat(withSequence(to(0.95, 1700), to(1, 1700)), 4));
      if (mood === 'happy') {
        lift.set(withRepeat(withSequence(to(0.1, 220), to(0, 220), to(0, 120)), 4));
        tall.set(withRepeat(withSequence(to(1.04, 220), to(0.93, 220), to(1, 120)), 4));
      }

      let open: ReturnType<typeof setTimeout>;
      const blink = setInterval(() => {
        setShut(true);
        open = setTimeout(() => setShut(false), BLINK_MS);
      }, BLINK_EVERY);

      return () => {
        clearInterval(blink);
        clearTimeout(open);
        setShut(false);
        [turn, shift, lift, tall].forEach((v) => cancelAnimation(v));
        turn.set(0);
        shift.set(0);
        lift.set(0);
        tall.set(1);
      };
    }, [mood, moving, reduceMotion, turn, shift, lift, tall]),
  );

  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: shift.get() * size },
      { translateY: -lift.get() * size },
      { rotate: `${turn.get()}deg` },
      { scaleY: tall.get() },
    ],
  }));

  return (
    <Animated.View style={[{ width: size, height: size * RATIO, transformOrigin: '50% 100%' }, body]} aria-hidden>
      <Svg width={size} height={size * RATIO} viewBox={VIEWBOX}>
        <Path d={N_PATH} fill="none" stroke={brand.ink} strokeWidth={210} strokeLinecap="round" strokeLinejoin="round" />
        <Path d={N_PATH} fill="none" stroke={brand.noodle} strokeWidth={150} strokeLinecap="round" strokeLinejoin="round" />
        <Face mood={mood} shut={shut} />
      </Svg>
    </Animated.View>
  );
}
