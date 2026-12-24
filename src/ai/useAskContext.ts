import { useEffect, useState } from 'react';
import { notesFor } from '../doctors/doctors';
import { useDoctors } from '../doctors/store';
import { isGrade } from '../material/inbox';
import { useMaterial } from '../material/store';
import type { Deadline } from '../moodle/deadlines';
import { loadCachedDeadlines } from '../storage/deadlinesCache';
import { loadDone } from '../storage/done';
import { upcomingExams } from '../today/today';
import { strings } from '../data/en/strings';
import { describePlan } from '../plan/rules';
import { usePlan } from '../plan/store';
import { buildContext } from './context';

const MAX_CONTEXT = 24_000; // the server refuses anything longer

/** The text noodle sends with each question, from what's saved on the phone. Null until that has loaded. */
export function useAskContext(): string | null {
  const material = useMaterial();
  const plan = usePlan();
  const doctors = useDoctors();
  const [now] = useState(() => Date.now()); // when the screen opened: plenty for one chat
  const [saved, setSaved] = useState<{ deadlines: Deadline[]; done: Set<string> } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadCachedDeadlines(), loadDone()]).then(
      ([deadlines, done]) => active && setSaved({ deadlines, done }),
      () => active && setSaved({ deadlines: [], done: new Set() }),
    );
    return () => {
      active = false;
    };
  }, []);

  if (!saved || !material.loaded || !plan.loaded || !doctors.loaded) return null;

  const kinds = strings.material.kinds;
  const week = buildContext({
    now,
    courses: material.courses.filter((c) => !c.ended).map((c) => c.name),
    deadlines: saved.deadlines.map((d) => ({
      title: d.title,
      courseName: d.courseName,
      dueAt: d.dueAt * 1000,
      done: saved.done.has(d.key),
    })),
    exams: upcomingExams(material.items, now),
    notes: notesFor(doctors, saved.deadlines, now).map((n) => ({ ...n, hasTime: !!n.time, unsure: !!n.unsure || !!n.changed })),
    updates: material.items.map((i) => ({
      name: i.name,
      courseName: i.courseName,
      kind: (kinds[i.modname] ?? kinds.other).toLowerCase(),
      at: i.at,
      excerpt: i.excerpt,
      grade: isGrade(i),
    })),
  });
  return (plan.major ? `${week}\n\n${describePlan(plan.major, plan.state)}` : week).slice(0, MAX_CONTEXT);
}
