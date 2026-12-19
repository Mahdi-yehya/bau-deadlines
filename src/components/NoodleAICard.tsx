import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { brand, radius, space, useColors, useIsDark } from '../theme';
import { useRtlIcon } from '../utils/rtl';
import { IntroPlaying } from './IntroAnimation';
import { NoodleName } from './NoodleName';
import { PressableScale } from './PressableScale';
import { TypedText } from './TypedText';

type Props = {
  /** What noodle says: written on the phone from your own data, no AI call. */
  line: string;
  /** False until the saved course data has loaded. */
  ready: boolean;
};

/**
 * noodle AI on the Today screen. The only card in inverted colours, so it reads as someone
 * talking to you, not one more item in the list.
 */
export function NoodleAICard({ line, ready }: Props) {
  const c = useColors();
  const forward = useRtlIcon();
  const t = strings.ask;
  const covered = useContext(IntroPlaying); // start talking once the opening animation is gone
  const dark = useIsDark();
  const ink = c.onChipActive;
  const noodle = dark ? brand.ink : brand.noodle; // yellow doesn't read on paper

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${t.noodle} ${t.ai}. ${line}`}
      accessibilityHint={t.openHint}
      onPress={() => router.push('/ask')}
      pressedScale={0.98}
      style={[styles.card, { backgroundColor: c.chipActive }]}
    >
      <View style={styles.top}>
        <NoodleName color={ink} nColor={noodle} tag />
        <ChevronRight size={22} color={ink} strokeWidth={2.25} style={forward} />
      </View>
      <TypedText text={line} variant="lead" color={ink} cursorColor={noodle} ready={ready && !covered} reserve keepCursor />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm, padding: space.lg, borderRadius: radius.card, marginTop: -space.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
