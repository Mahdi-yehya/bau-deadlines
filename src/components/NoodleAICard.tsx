import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { border, brand, minTap, radius, space, useColors, useIsDark } from '../theme';
import { useRtlIcon } from '../utils/rtl';
import { AppText } from './AppText';
import { NoodleName } from './NoodleName';
import { PressableScale } from './PressableScale';
import { TypedText } from './TypedText';

export type QuickQuestion = keyof typeof strings.ask.quick;

type Props = {
  /** What noodle says: written on the phone from your own data, no AI call. */
  line: string;
  questions: QuickQuestion[];
  /** False until the saved course data has loaded. */
  ready: boolean;
};

/**
 * noodle AI on the Today screen. The only card in inverted colours, so it reads as someone
 * talking to you, not one more item in the list.
 */
export function NoodleAICard({ line, questions, ready }: Props) {
  const c = useColors();
  const forward = useRtlIcon();
  const t = strings.ask;
  const dark = useIsDark();
  const ink = c.onChipActive;
  const noodle = dark ? brand.ink : brand.noodle; // yellow doesn't read on paper

  return (
    <View style={[styles.card, { backgroundColor: c.chipActive }]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${t.noodle} ${t.ai}. ${line}`}
        accessibilityHint={t.openHint}
        onPress={() => router.push('/ask')}
        pressedScale={0.98}
        style={styles.talk}
      >
        <View style={styles.top}>
          <NoodleName color={ink} nColor={noodle} tag />
          <ChevronRight size={22} color={ink} strokeWidth={2.25} style={forward} />
        </View>
        <TypedText text={line} variant="lead" color={ink} cursorColor={noodle} ready={ready} reserve keepCursor />
      </PressableScale>
      {questions.map((q) => (
        <PressableScale
          key={q}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/ask', params: { quick: q } })}
          style={[styles.question, { borderColor: ink }]}
        >
          <AppText variant="bodyStrong" style={{ color: ink }}>
            {t.quick[q]}
          </AppText>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.xs, padding: space.lg, borderRadius: radius.card, marginTop: -space.md },
  talk: { gap: space.sm, paddingBottom: space.xs },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  question: {
    minHeight: minTap,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderWidth: border.card,
    borderRadius: radius.button,
  },
});
