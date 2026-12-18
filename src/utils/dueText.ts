// Turns a Moodle due time into words students won't misread.
// Most BAU deadlines are 12:00 AM, which really means the night BEFORE that date,
// so "Wed 12:00 AM" becomes "Midnight · Tuesday night". Other times are shown as they are.

export type DueWords = {
  midnight: string;
  tonight: string;
  tomorrowNight: string;
  night: (day: string) => string;
  today: string;
  tomorrow: string;
  weekdays: readonly string[];
  months: readonly string[];
  am: string;
  pm: string;
};

export type DueGroup = 'today' | 'week' | 'later';

export type DueInfo = {
  group: DueGroup;
  line: string; // "Midnight · Wednesday night" or "8:00 AM · Tomorrow"
  isMidnight: boolean;
};

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Whole calendar days from today to the given day (0 = today, 1 = tomorrow). */
function dayOffset(target: Date, now: Date): number {
  return Math.round((startOfDay(target) - startOfDay(now)) / DAY);
}

function formatTime(d: Date, w: DueWords): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? w.am : w.pm}`;
}

/** "Wednesday", or "Wednesday 14 Jan" when it's more than 6 days away. */
function dayName(d: Date, now: Date, w: DueWords): string {
  const base = w.weekdays[d.getDay()];
  return dayOffset(d, now) > 6 ? `${base} ${d.getDate()} ${w.months[d.getMonth()]}` : base;
}

export function describeDue(dueAtSeconds: number, now: Date, w: DueWords): DueInfo {
  const due = new Date(dueAtSeconds * 1000);
  const isMidnight = due.getHours() === 0 && due.getMinutes() === 0;

  // A midnight deadline belongs to the evening before it.
  const effectiveDay = isMidnight ? new Date(due.getTime() - 1) : due;
  const offset = dayOffset(effectiveDay, now);

  const group: DueGroup = offset <= 0 ? 'today' : offset <= 7 ? 'week' : 'later';

  let line: string;
  if (isMidnight) {
    const when =
      offset <= 0 ? w.tonight : offset === 1 ? w.tomorrowNight : w.night(dayName(effectiveDay, now, w));
    line = `${w.midnight} · ${when}`;
  } else {
    const when = offset <= 0 ? w.today : offset === 1 ? w.tomorrow : dayName(due, now, w);
    line = `${formatTime(due, w)} · ${when}`;
  }
  return { group, line, isMidnight };
}
