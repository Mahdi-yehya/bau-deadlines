import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { brand, useColors } from '../theme';
import { NoodleGuy, type Look } from './NoodleGuy';

export type SceneName =
  | 'books' // nothing due: the books are closed
  | 'searching' // search, before and after finding nothing
  | 'reading' // nothing new yet: he reads while he waits
  | 'folder' // an empty course, or something that isn't there any more
  | 'offline'; // Moodle can't be reached: the cable is out

const W = 240;
const H = 180;
const GROUND = 'M10 172H230';

// The books stand alone: that screen already has him at the top, on the Ask noodle card.
const LOOKS: Record<SceneName, Look | null> = {
  books: null,
  searching: 'searching',
  reading: 'reading',
  folder: 'puzzled',
  offline: 'unplugged',
};

/** The walking n doing something that fits the screen he's on. Decorative: the text below says it. */
export function Scene({ name }: { name: SceneName }) {
  const c = useColors();
  const look = LOOKS[name];
  return (
    <View style={styles.scene} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <G fill="none" stroke={c.text} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          <Path d={GROUND} />
          <Props name={name} line={c.text} paper={c.surface} />
        </G>
      </Svg>
      {look && (
        <View style={styles.guy}>
          <NoodleGuy mood={look} size={111} />
        </View>
      )}
    </View>
  );
}

function Props({ name, line, paper }: { name: SceneName; line: string; paper: string }) {
  switch (name) {
    case 'books':
      return (
        <>
          <Rect x={62} y={142} width={116} height={28} rx={5} fill={line} />
          <Rect x={74} y={114} width={96} height={28} rx={5} fill={paper} />
          <Path d="M90 114V142" />
          <Rect x={66} y={86} width={106} height={28} rx={5} fill={brand.noodle} />
          <Path d="M92 78L146 64L158 68L149 76L95 86Z" fill={paper} />
          <Path d="M146 64L149 76" />
        </>
      );
    case 'searching':
      return (
        <>
          <Path d="M153 98L126 126" strokeWidth={12} />
          <Circle cx={178} cy={72} r={34} strokeWidth={8} fill={paper} />
          <Path d="M162 66H194M162 80H184" />
        </>
      );
    case 'reading':
      return (
        <>
          <Path
            d="M176 118C160 104 140 104 126 110V164C140 158 160 158 176 170C192 158 212 158 228 164V110C212 104 192 104 176 118Z"
            fill={paper}
          />
          <Path d="M176 118V168M140 124L162 128M140 138L162 142M190 128L214 124M190 142L214 138" />
        </>
      );
    case 'folder':
      return (
        <>
          <Path d="M134 168V100H164L174 112H224V168Z" fill={brand.noodle} />
          <Path d="M134 168L146 128H234L224 168Z" fill={paper} />
        </>
      );
    case 'offline':
      return (
        <>
          <Path d="M112 150C128 170 132 120 146 120" />
          <Rect x={146} y={108} width={22} height={24} rx={5} fill={brand.noodle} />
          <Path d="M168 115H177M168 125H177" />
          <Rect x={196} y={104} width={26} height={32} rx={6} fill={paper} />
          <Path d="M222 120H234" />
        </>
      );
  }
}

const styles = StyleSheet.create({
  scene: { width: W, height: H },
  guy: { position: 'absolute', left: 14, top: 22 }, // his feet on the ground line
});
