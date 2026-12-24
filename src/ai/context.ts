// What noodle tells the AI about the student: built on the phone from data noodle already has.
// Pure logic, so it can be unit-tested. Only course names, deadlines, exam dates and recent
// course updates go in: never the Moodle token, the student's name or their files.

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = 86400_000;

export type ContextInput = {
  now: number;
  courses: string[];
  deadlines: { title: string; courseName: string; dueAt: number /* ms */; done: boolean }[];
  exams: { title: string; courseName: string; at: number; hasTime: boolean }[];
  /** What the AI found in announcements (src/doctors), if the student switched that on. */
  notes?: { title: string; courseName: string; details: string | null; at: number | null; hasTime: boolean; unsure: boolean }[];
  updates: { name: string; courseName: string; kind: string; at: number; excerpt?: string; grade: boolean }[];
};

const pad = (n: number) => String(n).padStart(2, '0');
const date = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const time = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** "Thursday 17 Dec 2026 at midnight (Thursday night)" for 00:00, else "Friday 18 Dec 2026 at 08:00". */
export function dueWhen(ms: number): string {
  const d = new Date(ms);
  if (d.getHours() === 0 && d.getMinutes() === 0) {
    const night = new Date(ms - 60_000);
    return `${date(night)} at midnight (${DAYS[night.getDay()]} night)`;
  }
  return `${date(d)} at ${time(d)}`;
}

const MAX_DEADLINES = 30;
const MAX_UPDATES = 25;
const MAX_NOTES = 15;
const UPDATES_FOR_DAYS = 14;

export function buildContext(input: ContextInput): string {
  const now = new Date(input.now);
  const lines: string[] = [];
  lines.push(`Now: ${date(now)}, ${time(now)} (Beirut time).`);

  if (input.courses.length) {
    lines.push('', 'Courses this semester:');
    for (const c of input.courses) lines.push(`- ${c}`);
  }

  const open = input.deadlines.filter((d) => !d.done && d.dueAt >= input.now).sort((a, b) => a.dueAt - b.dueAt);
  const done = input.deadlines.filter((d) => d.done && d.dueAt >= input.now);
  lines.push('', 'Deadlines still to do (soonest first):');
  if (!open.length) lines.push('- none');
  for (const d of open.slice(0, MAX_DEADLINES)) lines.push(`- ${d.title} (${d.courseName}): due ${dueWhen(d.dueAt)}`);
  if (done.length) {
    lines.push('', 'Already marked done by the student:');
    for (const d of done.slice(0, MAX_DEADLINES)) lines.push(`- ${d.title} (${d.courseName})`);
  }

  lines.push('', 'Exams read from announcements (can be wrong; the announcement title is in quotes):');
  if (!input.exams.length) lines.push('- none found');
  for (const e of input.exams) {
    const d = new Date(e.at);
    lines.push(`- ${e.courseName}: ${date(d)}${e.hasTime ? ` at ${time(d)}` : ''}, from "${e.title}"`);
  }

  if (input.notes?.length) {
    lines.push('', 'Other things read from announcements by AI (can be wrong):');
    for (const n of input.notes.slice(0, MAX_NOTES)) {
      const d = n.at === null ? null : new Date(n.at);
      const when = !d ? 'no date given' : `${date(d)}${n.hasTime ? ` at ${time(d)}` : ''}${n.unsure ? ' (date uncertain)' : ''}`;
      lines.push(`- ${n.courseName}: ${n.title}, ${when}${n.details ? `, ${n.details}` : ''}`);
    }
  }

  const recent = input.updates
    .filter((u) => input.now - u.at < UPDATES_FOR_DAYS * DAY)
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_UPDATES);
  lines.push('', `Course updates in the last ${UPDATES_FOR_DAYS} days (newest first):`);
  if (!recent.length) lines.push('- none');
  for (const u of recent) {
    const what = u.grade ? `${u.kind}, grades` : u.kind;
    const excerpt = u.excerpt ? `: ${u.excerpt.replace(/\s+/g, ' ').slice(0, 220)}` : '';
    lines.push(`- ${date(new Date(u.at))}, ${u.courseName}, ${what}: "${u.name}"${excerpt}`);
  }

  return lines.join('\n');
}
