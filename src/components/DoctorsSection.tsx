import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { strings } from '../data/en/strings';
import type { DoctorNote } from '../doctors/doctors';
import { addReminder, answerOffer, removeReminder } from '../doctors/store';
import { border, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { AppText } from './AppText';
import { Button } from './Button';
import { DoctorCard } from './DoctorCard';

const SHOWN = 3;

type Props = { notes: DoctorNote[]; now: number; onHide: (note: DoctorNote) => void; onOpen: (note: DoctorNote) => void };

/** Today → "From your doctors": what the AI found in announcements, soonest first. */
export function DoctorsSection({ notes, now, onHide, onOpen }: Props) {
  const t = strings.doctors;
  const [all, setAll] = useState(false);
  const shown = all ? notes : notes.slice(0, SHOWN);

  const add = async (id: string) => {
    const ok = await addReminder(id);
    if (ok) haptic.success();
    else haptic.warning();
    return ok;
  };

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="section" accessibilityRole="header">
          {t.title}
        </AppText>
        <AppText variant="small" tone="muted">
          {t.hint}
        </AppText>
      </View>
      <View style={styles.cards}>
        {shown.map((n) => (
          <Animated.View key={n.id} exiting={FadeOut.duration(motion.base)} layout={LinearTransition.springify().damping(20)}>
            <DoctorCard note={n} now={now} onAdd={add} onRemove={removeReminder} onHide={onHide} onOpen={onOpen} />
          </Animated.View>
        ))}
      </View>
      {notes.length > shown.length && <Button label={t.more(notes.length - shown.length)} size="sm" variant="ghost" onPress={() => setAll(true)} />}
    </View>
  );
}

/** Asks once whether noodle may read announcements. Nothing is sent before a yes on the next screen. */
export function DoctorsOffer() {
  const t = strings.doctors.offer;
  const c = useColors();
  return (
    <View style={[styles.offer, { borderColor: c.line }]}>
      <AppText variant="card" accessibilityRole="header">
        {t.title}
      </AppText>
      <AppText variant="body">{t.body}</AppText>
      <View style={styles.actions}>
        <Button label={t.how} size="sm" variant="secondary" onPress={() => router.push('/doctors')} />
        <Button label={t.no} size="sm" variant="ghost" onPress={answerOffer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.md },
  heading: { gap: space.xxs },
  cards: { gap: space.sm },
  offer: { gap: space.sm, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
