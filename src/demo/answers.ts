import { strings } from '../data/en/strings.ts';
import { demoDeadlines, demoMaterial } from './data.ts';

// Ask noodle in the demo. The real one needs a BAU login, so these answers are written in
// advance and filled in from the made-up courses. The screen says they're samples.

const { weekdays, months } = strings.due;

const dayOf = (at: number) => `${weekdays[new Date(at).getDay()]} ${new Date(at).getDate()} ${months[new Date(at).getMonth()]}`;

function timeOf(at: number): string {
  const d = new Date(at);
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
}

/** BAU's 12:00 AM means the night before. */
const dueLine = (at: number) => (new Date(at).getHours() === 0 ? `${dayOf(at - 1)} at midnight` : `${dayOf(at)} at ${timeOf(at)}`);

export function demoAnswer(question: string): string {
  const t = strings.demo.answers;
  const deadlines = demoDeadlines('list').map((d) => ({ ...d, at: d.dueAt * 1000 }));
  const { items } = demoMaterial('list');
  const exams = items.filter((i) => i.exam).sort((a, b) => a.exam!.at - b.exam!.at);
  const examLines = exams.map((e) => `- ${e.courseName}: ${dayOf(e.exam!.at)} at ${timeOf(e.exam!.at)}`);
  const list = (n: number) => deadlines.slice(0, n).map((d) => `- ${d.title} (${d.courseName}): ${dueLine(d.at)}`);

  if (/next semester|prerequisite|\btake\b|register/i.test(question)) return t.semester;
  if (/plan|study|week/i.test(question)) return [t.plan, ...list(4), t.planExams, ...examLines].join('\n');
  if (/exam|final|midterm|quiz/i.test(question)) return [t.exams, ...examLines, t.examsCheck].join('\n');
  if (/announce|doctor|post|news/i.test(question)) {
    return [t.news, ...items.filter((i) => i.modname === 'announcement').map((p) => `- ${p.courseName}: ${p.name}`)].join('\n');
  }
  if (/due|deadline|assignment|homework|monday/i.test(question)) return [t.due, ...list(deadlines.length)].join('\n');
  return t.other;
}
