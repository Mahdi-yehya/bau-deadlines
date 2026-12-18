import { memo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Line, Path, Polyline } from 'react-native-svg';
import {
  Atom,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  Calculator,
  Code,
  Cpu,
  Dna,
  FlaskConical,
  Globe,
  Languages,
  Microscope,
  Music,
  NotebookPen,
  Palette,
  Pill,
  Scale,
  Sigma,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react-native';
import { courseLook, type CourseIcon, type Pattern, type Tone } from '../courses/identity';
import { brand } from '../theme';

export const ICONS: Record<CourseIcon, LucideIcon> = {
  atom: Atom,
  flask: FlaskConical,
  sigma: Sigma,
  code: Code,
  book: BookOpen,
  languages: Languages,
  dna: Dna,
  microscope: Microscope,
  cpu: Cpu,
  calculator: Calculator,
  briefcase: Briefcase,
  scale: Scale,
  building: Building2,
  stethoscope: Stethoscope,
  pill: Pill,
  brain: Brain,
  globe: Globe,
  palette: Palette,
  music: Music,
  notebook: NotebookPen,
};

const W = 400; // the pattern is drawn on a 400-wide canvas and cropped to the tile

/** The noodle-line pattern itself. Brand colours only: ink lines on yellow, paper lines on ink. */
const PatternLines = memo(function PatternLines({ pattern, color, height }: { pattern: Pattern; color: string; height: number }) {
  const stroke = { stroke: color, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const rows = Math.ceil(height / 22) + 1;
  switch (pattern) {
    case 'waves':
      return (
        <G {...stroke}>
          {Array.from({ length: rows }, (_, r) => {
            const y = r * 22 + 6;
            let d = `M -10 ${y}`;
            for (let x = -10; x < W + 20; x += 40) d += ` q 10 -9 20 0 t 20 0`;
            return <Path key={r} d={d} />;
          })}
        </G>
      );
    case 'dots':
      return (
        <G fill={color}>
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: 21 }, (_, i) => <Circle key={`${r}-${i}`} cx={i * 20 + (r % 2 ? 10 : 0)} cy={r * 20 + 6} r={3} />),
          )}
        </G>
      );
    case 'stripes':
      return (
        <G {...stroke}>
          {Array.from({ length: 30 }, (_, i) => (
            <Line key={i} x1={i * 22 - height} y1={height + 4} x2={i * 22} y2={-4} />
          ))}
        </G>
      );
    case 'zigzag':
      return (
        <G {...stroke}>
          {Array.from({ length: rows }, (_, r) => {
            const y = r * 24 + 8;
            const pts: string[] = [];
            for (let x = -10, up = true; x < W + 20; x += 14, up = !up) pts.push(`${x},${up ? y - 6 : y + 6}`);
            return <Polyline key={r} points={pts.join(' ')} />;
          })}
        </G>
      );
    case 'rings':
      return (
        <G {...stroke}>
          {Array.from({ length: 14 }, (_, i) => (
            <Circle key={i} cx={W - 30} cy={height / 2} r={16 + i * 18} />
          ))}
        </G>
      );
    case 'grid':
      return (
        <G {...stroke}>
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: 15 }, (_, i) => {
              const x = i * 28 + (r % 2 ? 14 : 0);
              const y = r * 24 + 8;
              return <Path key={`${r}-${i}`} d={`M ${x - 5} ${y} h 10 M ${x} ${y - 5} v 10`} />;
            }),
          )}
        </G>
      );
  }
});

type ArtProps = {
  courseId: number;
  icon: CourseIcon;
  height: number;
  /** Size of the icon disc. */
  badge?: number;
  style?: StyleProp<ViewStyle>;
};

/** A course's banner: its pattern on a yellow or ink tile, with its icon in a disc at the start. */
export function CourseArt({ courseId, icon, height, badge = 52, style }: ArtProps) {
  const { pattern, tone } = courseLook(courseId);
  return <ArtView pattern={pattern} tone={tone} icon={icon} height={height} badge={badge} style={style} />;
}

export function ArtView({ pattern, tone, icon, height, badge = 52, style }: Omit<ArtProps, 'courseId'> & { pattern: Pattern; tone: Tone }) {
  const yellow = tone === 'noodle';
  const Icon = ICONS[icon];
  return (
    <View style={[styles.art, { height, backgroundColor: yellow ? brand.noodle : brand.ink }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="xMinYMid slice" style={[StyleSheet.absoluteFill, { opacity: yellow ? 0.22 : 0.18 }]}>
        <PatternLines pattern={pattern} color={yellow ? brand.ink : brand.paper} height={height} />
      </Svg>
      <View
        style={[
          styles.badge,
          { width: badge, height: badge, borderRadius: badge / 2, backgroundColor: yellow ? brand.ink : brand.noodle },
        ]}
      >
        <Icon size={badge * 0.5} color={yellow ? brand.noodle : brand.ink} strokeWidth={2.25} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { overflow: 'hidden', justifyContent: 'center', paddingHorizontal: 16 },
  badge: { alignItems: 'center', justifyContent: 'center' },
});
