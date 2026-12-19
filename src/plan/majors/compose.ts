import type { Major } from '../types';

/**
 * Puts a major's own courses together with the shared lists (university, faculty):
 * - a course the major already has is left out of the lists
 * - where BAU gives one number of credits for all university electives, its three lists become one
 * - a list the major doesn't use is left out
 */
export function compose(major: Major): Major {
  const lists = new Set(major.groups.map((g) => g.id));
  const seen = new Set<string>();
  const courses = major.courses.flatMap((c) => {
    const group = c.group && !lists.has(c.group) && ['social', 'humanities', 'other'].includes(c.group) ? 'university' : c.group;
    if (seen.has(c.code) || (group && c.semester === undefined && !lists.has(group))) return [];
    seen.add(c.code);
    return [group === c.group ? c : { ...c, group }];
  });
  return { ...major, courses };
}
