import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Bell, BellRing, CalendarClock, CalendarX2, ClipboardList, GraduationCap, ListChecks, Backpack, X, type LucideIcon } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { clockText, reminderTimes, type DoctorKind, type DoctorNote } from '../doctors/doctors';
import { openPhoneSettings } from '../reminders/notifications';
import { daysUntil } from '../today/today';
import { border, brand, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { IconButton } from './IconButton';

const ICONS: Record<DoctorKind, LucideIcon> = {
  exam: GraduationCap,
  quiz: ListChecks,
  deadline: ClipboardList,
  cancelled: CalendarX2,
  change: CalendarClock,
  bring: Backpack,
};

const w = strings.due;

/** "Tuesday 5 Jan · 10:00 AM", with "Tomorrow" when it's that close. */
function whenText(note: DoctorNote, now: number): string {
  if (note.at === null) return strings.doctors.noDate;
  const d = new Date(note.at);
  const days = daysUntil(note.at, now);
  const day = days < 2 ? strings.today.countdown(days) : `${w.weekdays[d.getDay()]} ${d.getDate()} ${w.months[d.getMonth()]}`;
  return note.time ? `${day} · ${clockText(note.time, w)}` : day;
}

type Props = {
  note: DoctorNote;
  now: number;
  /** Resolves to false when notifications aren't allowed. */
  onAdd: (id: string) => Promise<boolean>;
  onRemove: (id: string) => void;
  onHide: (note: DoctorNote) => void;
  onOpen: (note: DoctorNote) => void;
};

/**
 * One thing the AI found in an announcement. The doctor's own sentence is always on the card,
 * and it only becomes a reminder when the student adds it.
 */
export function DoctorCard({ note, now, onAdd, onRemove, onHide, onOpen }: Props) {
  const t = strings.doctors;
  const c = useColors();
  const [blocked, setBlocked] = useState(false);
  const added = note.status === 'added';
  const Icon = ICONS[note.kind];
  const canRemind = !note.unsure && reminderTimes(note, now).length > 0;
  const warning = note.changed ? t.changed : note.unsure ? t.unsure : null;

  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: added ? c.line : c.skeleton }]}>
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: added ? brand.noodle : c.skeleton }]}>
          <Icon size={20} color={added ? brand.ink : c.text} strokeWidth={2.25} />
        </View>
        <View style={styles.words}>
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {`${t.kinds[note.kind]} · ${note.courseName}`.toUpperCase()}
          </AppText>
          <AppText variant="card">{note.title}</AppText>
          <AppText variant="bodyStrong">{whenText(note, now)}</AppText>
          {note.details ? <AppText variant="body">{note.details}</AppText> : null}
        </View>
        <View style={styles.close}>
          <IconButton icon={X} label={t.hide(note.title)} onPress={() => onHide(note)} color={c.textMuted} />
        </View>
      </View>

      <View style={[styles.quote, { borderColor: c.text }]}>
        <AppText variant="small" tone="muted">
          {t.quote(note.quote)}
        </AppText>
      </View>

      {warning && <AppText variant="bodyStrong">{warning}</AppText>}
      {blocked && !added && (
        <View style={styles.blocked}>
          <AppText variant="small">{t.blocked}</AppText>
          <Button label={strings.reminders.off.openSettings} size="sm" variant="ghost" onPress={openPhoneSettings} />
        </View>
      )}

      <View style={styles.actions}>
        {added ? (
          <Button label={t.added} icon={BellRing} size="sm" variant="secondary" accessibilityHint={t.removeHint} onPress={() => onRemove(note.id)} />
        ) : canRemind ? (
          <Button label={t.add} icon={Bell} size="sm" variant="secondary" accessibilityHint={note.title} onPress={async () => setBlocked(!(await onAdd(note.id)))} />
        ) : null}
        <Button label={t.open} size="sm" variant="ghost" accessibilityHint={note.title} onPress={() => onOpen(note)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: space.md, gap: space.sm, borderWidth: border.card, borderRadius: radius.card },
  top: { flexDirection: 'row', gap: space.sm },
  icon: { width: 40, height: 40, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, gap: 2 },
  close: { marginTop: -space.xs, marginEnd: -space.xs },
  quote: { borderStartWidth: 2, paddingStart: space.sm },
  blocked: { gap: space.xxs, alignItems: 'flex-start' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
