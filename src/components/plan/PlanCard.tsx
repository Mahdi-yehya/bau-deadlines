import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { finishedCourses, nextSemester, progress } from '../../plan/rules';
import { usePlan } from '../../plan/store';
import { border, radius, space, useColors } from '../../theme';
import { useRtlIcon } from '../../utils/rtl';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';
import { PlanProgress } from './PlanProgress';

/** My plan on the Courses tab: where you are and what's next. */
export function PlanCard() {
  const t = strings.plan;
  const c = useColors();
  const forward = useRtlIcon();
  const { state, loaded, major, moodleNames } = usePlan();
  if (!loaded) return null;

  const ask = major && finishedCourses(major, state, moodleNames).length > 0;
  const line = !major ? t.card.setUpBody : ask ? t.card.askPassed : t.card.next(nextSemester(major, state).credits);
  const p = major && progress(major, state);

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={[major ? t.title : t.card.setUp, line, p && t.card.passed(p.passed, p.total)].filter(Boolean).join('. ')}
      onPress={() => router.push('/plan')}
      pressedScale={0.98}
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }]}
    >
      <View style={styles.top}>
        <View style={styles.text}>
          <AppText variant="card">{major ? t.title : t.card.setUp}</AppText>
          <AppText variant="body" tone="muted">
            {line}
          </AppText>
        </View>
        <ChevronRight size={22} color={c.text} strokeWidth={2.25} style={forward} />
      </View>
      {p && <PlanProgress {...p} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  text: { flex: 1, gap: 2 },
});
