import { useEffect, useState } from 'react';
import { DEMO } from '../config';
import { demoDeadlines } from '../dev/demoData';
import { isGrade } from '../material/inbox';
import { useMaterial } from '../material/store';
import type { Deadline } from '../moodle/deadlines';
import { loadCachedDeadlines } from '../storage/deadlinesCache';
import { loadDone } from '../storage/done';
import { upcomingExams } from '../today/today';
import { strings } from '../data/en/strings';
import { buildContext } from './context';

/** The text noodle sends with each question: built from what's already saved on the phone. */
export function useAskContext(): string {
  const material = useMaterial();
  const [now] = useState(() => Date.now()); // when the screen opened: plenty for one chat
  const [saved, setSaved] = useState<{ deadlines: Deadline[]; done: Set<string> } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([DEMO ? demoDeadlines() : loadCachedDeadlines(), loadDone()]).then(([deadlines, done]) => {
      if (active) setSaved({ deadlines, done });
    });
    return () => {
      active = false;
    };
  }, []);

  const kinds = strings.material.kinds;
  return buildContext({
    now,
    courses: material.courses.map((c) => c.name),
    deadlines: (saved?.deadlines ?? []).map((d) => ({
      title: d.title,
      courseName: d.courseName,
      dueAt: d.dueAt * 1000,
      done: saved?.done.has(d.key) ?? false,
    })),
    exams: upcomingExams(material.items, now),
    updates: material.items.map((i) => ({
      name: i.name,
      courseName: i.courseName,
      kind: (kinds[i.modname] ?? kinds.other).toLowerCase(),
      at: i.at,
      excerpt: i.excerpt,
      grade: isGrade(i),
    })),
  });
}
