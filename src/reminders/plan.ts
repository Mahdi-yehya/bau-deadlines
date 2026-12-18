// Decides which reminders to schedule. Pure logic (no phone APIs), so it can be unit-tested.
import type { Deadline } from '../moodle/deadlines';

export type ReminderPrefs = {
  /** 8 PM the day before (for a 12:00 AM deadline: the evening before "tonight"). */
  dayBefore: boolean;
  /** 6 PM on the due day. */
  dueDay: boolean;
  /** 3 hours before the deadline. */
  threeHours: boolean;
};

export type ReminderKind = keyof ReminderPrefs;

export type ReminderWords = {
  dueTomorrowNight: string;
  dueTomorrowAt: (time: string) => string;
  dueTonight: string;
  dueTodayAt: (time: string) => string;
  threeHoursLeft: string;
  body: (title: string, course: string) => string;
  am: string;
  pm: string;
};

export type PlannedReminder = {
  id: string;
  kind: ReminderKind;
  fireAt: number; // ms
  title: string;
  body: string;
  data: { key: string; url: string };
};

/** iOS keeps at most 64 pending local notifications; stay under it. */
export const MAX_SCHEDULED = 60;
/** No reminders between midnight and 7 AM. */
const QUIET_UNTIL_HOUR = 7;
/** Two reminders for the same deadline closer than this: keep only the first. */
const MIN_GAP_MS = 60 * 60 * 1000;
/** Don't schedule anything that would fire in the next minute. */
const MIN_LEAD_MS = 60 * 1000;

function at(dayMs: number, addDays: number, hour: number): number {
  const d = new Date(dayMs);
  d.setDate(d.getDate() + addDays);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function formatTime(d: Date, w: ReminderWords): string {
  const h = d.getHours();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? w.am : w.pm}`;
}

export function planReminders(
  deadlines: Deadline[],
  done: Set<string>,
  prefs: ReminderPrefs,
  now: number,
  words: ReminderWords,
): PlannedReminder[] {
  const out: PlannedReminder[] = [];

  for (const d of deadlines) {
    if (done.has(d.key)) continue;
    const dueMs = d.dueAt * 1000;
    if (dueMs <= now) continue;

    const due = new Date(dueMs);
    const isMidnight = due.getHours() === 0 && due.getMinutes() === 0;
    // A 12:00 AM deadline belongs to the night before: that's the "due day".
    const dueDay = startOfDay(dueMs - 1);
    const time = formatTime(due, words);

    const candidates: { kind: ReminderKind; fireAt: number; title: string }[] = [
      {
        kind: 'dayBefore',
        fireAt: at(dueDay, -1, 20),
        title: isMidnight ? words.dueTomorrowNight : words.dueTomorrowAt(time),
      },
      {
        kind: 'dueDay',
        fireAt: at(dueDay, 0, 18),
        title: isMidnight ? words.dueTonight : words.dueTodayAt(time),
      },
      { kind: 'threeHours', fireAt: dueMs - 3 * 60 * 60 * 1000, title: words.threeHoursLeft },
    ];

    const kept: number[] = [];
    for (const c of candidates) {
      if (!prefs[c.kind]) continue;
      if (c.fireAt >= dueMs || c.fireAt < now + MIN_LEAD_MS) continue;
      if (new Date(c.fireAt).getHours() < QUIET_UNTIL_HOUR) continue;
      if (kept.some((k) => Math.abs(k - c.fireAt) < MIN_GAP_MS)) continue;
      kept.push(c.fireAt);
      out.push({
        id: `${d.key}:${c.kind}`,
        kind: c.kind,
        fireAt: c.fireAt,
        title: c.title,
        body: words.body(d.title, d.courseName),
        data: { key: d.key, url: d.url },
      });
    }
  }

  return out.sort((a, b) => a.fireAt - b.fireAt).slice(0, MAX_SCHEDULED);
}
