import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { brand, radius, space, useColors, useIsDark } from '../theme';
import type { Mood } from '../today/today';
import { useRtlIcon } from '../utils/rtl';
import { AskTitle } from './AskTitle';
import { IntroPlaying } from './IntroAnimation';
import { NoodleGuy } from './NoodleGuy';
import { PressableScale } from './PressableScale';
import { TypedText } from './TypedText';

type Props = {
  /** What noodle says and how he feels: worked out on the phone from your own data, no AI call. */
  line: string;
  mood: Mood;
  /** False until the saved course data has loaded. */
  ready: boolean;
};

/**
 * Ask noodle on the Today screen. The only card in inverted colours, so it reads as someone
 * talking to you, not one more item in the list.
 */
export function AskCard({ line, mood, ready }: Props) {
  const c = useColors();
  const forward = useRtlIcon();
  const t = strings.ask;
  const awake = !useContext(IntroPlaying) && ready; // start once the opening animation is gone
  const dark = useIsDark();
  const ink = c.onChipActive;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${t.title}, ${t.ai}. ${line}`}
      accessibilityHint={t.openHint}
      onPress={() => router.push('/ask')}
      pressedScale={0.98}
      style={[styles.card, { backgroundColor: c.chipActive }]}
    >
      <NoodleGuy mood={ready ? mood : 'hello'} size={64} moving={awake} />
      <View style={styles.words}>
        <View style={styles.top}>
          <AskTitle color={ink} />
          <ChevronRight size={22} color={ink} strokeWidth={2.25} style={forward} />
        </View>
        <TypedText text={line} variant="lead" color={ink} cursorColor={dark ? brand.ink : brand.noodle} ready={awake} reserve keepCursor />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.md, borderRadius: radius.card, marginTop: -space.md },
  words: { flex: 1, gap: space.xs },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
