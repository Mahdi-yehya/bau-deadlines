import { StyleSheet, View } from 'react-native';
import { strings } from '../data/en/strings';
import { daysUntil, type Exam } from '../today/today';
import { border, brand, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

const w = strings.due;

function timeText(at: number): string {
  const d = new Date(at);
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? w.am : w.pm}`;
}

/** "Tuesday 22 Dec · 8:30 AM" */
export function examWhen(e: Exam): string {
  const d = new Date(e.at);
  const day = `${w.weekdays[d.getDay()]} ${d.getDate()} ${w.months[d.getMonth()]}`;
  return e.hasTime ? `${day} · ${timeText(e.at)}` : day;
}

/**
 * One exam: a date tile (yellow when it's today or tomorrow), the countdown, course and the
 * post's title. Tapping opens the announcement, so you can check the date yourself.
 */
export function ExamCard({ exam, now, onOpen }: { exam: Exam; now: number; onOpen: (exam: Exam) => void }) {
  const c = useColors();
  const days = daysUntil(exam.at, now);
  const soon = days <= 1;
  const d = new Date(exam.at);
  const countdown = strings.today.countdown(days);
  const when = examWhen(exam);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={strings.today.examA11y(countdown, exam.title, exam.courseName, when)}
      onPress={() => onOpen(exam)}
      pressedScale={0.98}
      style={[styles.card, { backgroundColor: c.surface, borderColor: soon ? c.line : c.skeleton }]}
    >
      <View style={[styles.date, { backgroundColor: soon ? brand.noodle : c.skeleton }]}>
        <AppText variant="section" style={{ color: soon ? brand.ink : c.text }}>
          {d.getDate()}
        </AppText>
        <AppText variant="label" style={{ color: soon ? brand.ink : c.text }}>
          {w.months[d.getMonth()].toUpperCase()}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="label" tone="muted" numberOfLines={1}>
          {`${countdown} · ${exam.courseName}`.toUpperCase()}
        </AppText>
        <AppText variant="card" numberOfLines={2}>
          {exam.title}
        </AppText>
        <AppText variant="small" tone="muted">
          {when}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderWidth: border.card,
    borderRadius: radius.card,
  },
  date: { width: 64, height: 64, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
