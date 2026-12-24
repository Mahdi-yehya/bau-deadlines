import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnnouncementsStep } from '../components/AnnouncementsStep';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { CoursesIcon } from '../components/CoursesIcon';
import { NoodleGuy } from '../components/NoodleGuy';
import { MajorPicker } from '../components/plan/MajorPicker';
import { RemindersStep } from '../components/RemindersStep';
import { CalendarClock, MessageCircle } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { updatePlan, usePlan } from '../plan/store';
import { savePrefs } from '../reminders/prefs';
import { motion, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useGutter } from '../hooks/useGutter';

type Step = 'major' | 'reminders' | 'announcements' | 'done';
const STEPS: Step[] = ['major', 'reminders', 'announcements', 'done'];

/**
 * Shown once, right after the first login: your major, reminders, announcements, then where things are.
 * With `only=announcements`, just that question: for people who did the setup before it existed.
 */
export default function Start() {
  const g = useGutter();
  const t = strings.start;
  const c = useColors();
  const { loaded } = usePlan();
  const only = useLocalSearchParams<{ only?: string }>().only === 'announcements';
  const [step, setStep] = useState<Step>(only ? 'announcements' : 'major');

  const finish = async () => {
    await savePrefs({ introSeen: true });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const at = STEPS.indexOf(step);
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={[styles.bar, { paddingStart: g(space.lg).paddingHorizontal, paddingEnd: g(space.xs).paddingHorizontal }]}>
        {!only && (
          <View style={styles.progress} accessible accessibilityLabel={t.step(at + 1, STEPS.length)}>
            {STEPS.map((s, i) => (
              <View key={s} style={[styles.dot, { backgroundColor: i <= at ? c.brand : c.skeleton, borderColor: i <= at ? c.onBrand : c.skeleton }]} />
            ))}
          </View>
        )}
        {step === 'major' && <Button label={t.skip} variant="ghost" size="sm" onPress={() => setStep('reminders')} />}
      </View>

      <Animated.View key={step} entering={FadeIn.duration(motion.base)} style={styles.body}>
        {step === 'major' && loaded && (
          <MajorPicker
            onPick={(m) => {
              haptic.success();
              updatePlan((s) => ({ ...s, major: m.id }));
              setStep('reminders');
            }}
          />
        )}
        {step === 'reminders' && <RemindersStep onDone={() => setStep('announcements')} />}
        {step === 'announcements' && <AnnouncementsStep onDone={only ? finish : () => setStep('done')} />}
        {step === 'done' && <Done onFinish={finish} />}
      </Animated.View>
    </SafeAreaView>
  );
}

/** The three places worth knowing, then into the app. */
function Done({ onFinish }: { onFinish: () => void }) {
  const t = strings.start.done;
  const g = useGutter();
  const c = useColors();
  const enter = (i: number) => FadeInDown.delay(80 + i * motion.stagger * 2).duration(motion.enter);
  const rows = [
    { key: 'today', icon: <CalendarClock size={26} color={c.text} strokeWidth={2.25} />, ...t.today },
    { key: 'courses', icon: <CoursesIcon size={26} color={c.text} />, ...t.courses },
    { key: 'ask', icon: <MessageCircle size={26} color={c.text} strokeWidth={2.25} />, ...t.ask },
  ];
  return (
    <View style={[styles.done, g(space.lg)]}>
      <View style={styles.middle}>
        <NoodleGuy mood="happy" size={96} />
        <AppText variant="title" accessibilityRole="header">
          {t.title}
        </AppText>
        {rows.map((r, i) => (
          <Animated.View key={r.key} entering={enter(i)} style={styles.row} accessible>
            {r.icon}
            <View style={styles.rowText}>
              <AppText variant="bodyStrong">{r.title}</AppText>
              <AppText tone="muted">{r.body}</AppText>
            </View>
          </Animated.View>
        ))}
      </View>
      <Button label={t.button} onPress={onFinish} fullWidth />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, paddingStart: space.lg, paddingEnd: space.xs },
  progress: { flexDirection: 'row', gap: space.xs },
  dot: { width: 28, height: 10, borderRadius: 5, borderWidth: 1.5 },
  body: { flex: 1 },
  done: { flex: 1, paddingHorizontal: space.lg, paddingBottom: space.md },
  middle: { flex: 1, justifyContent: 'center', gap: space.xl },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  rowText: { flex: 1, gap: 2 },
});
