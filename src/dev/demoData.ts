// Sample data for development screenshots only (see DEMO in src/config.ts).
// Titles come from the noodle brand canvas mockup.
import { DEMO, MOODLE_URL } from '../config';
import type { Deadline } from '../moodle/deadlines';
import type { SiteInfo } from '../moodle/api';
import type { MaterialItem, MaterialState } from '../material/inbox';

export const demoUser: SiteInfo = { userid: 0, fullname: 'Demo Student', sitename: 'Beirut Arab University Moodle' };

/** 12:00 AM, `days` days from today (so days=1 is due "tonight"). */
function midnightIn(days: number): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime() / 1000;
}

function atIn(days: number, hour: number): number {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime() / 1000;
}

export function demoDeadlines(): Deadline[] {
  const url = `${MOODLE_URL}/my/`;
  if (DEMO === 'odd') {
    return [
      { key: 'odd:1', courseId: 0, courseName: '', title: 'A date that belongs to no course', dueAt: midnightIn(1), url },
      { key: 'odd:2', courseId: 11, courseName: ODD_COURSES[0].name, title: 'تسليم البحث النهائي', dueAt: atIn(3, 9), url },
      { key: 'odd:3', courseId: 12, courseName: ODD_COURSES[1].name, title: 'Case presentation: interprofessional management of a patient with multiple chronic conditions (group 4B, resubmission)', dueAt: atIn(4, 14), url },
    ];
  }
  return [
    { key: 'demo:1', courseId: 1, courseName: 'General Physics', title: 'Assignment 6: Sound Waves', dueAt: midnightIn(1), url },
    { key: 'demo:2', courseId: 2, courseName: 'Principles of Chemistry Lab.', title: 'Lab report 4', dueAt: atIn(2, 8), url },
    { key: 'demo:3', courseId: 3, courseName: 'Calculus & Analytical geometry', title: 'Assignment 2', dueAt: midnightIn(4), url },
    { key: 'demo:4', courseId: 1, courseName: 'General Physics', title: 'Chapter 8: Mirrors and Lens', dueAt: midnightIn(6), url },
    { key: 'demo:5', courseId: 4, courseName: 'General English Advanced', title: 'Essay draft', dueAt: midnightIn(12), url },
  ];
}

const ODD_COURSES: MaterialState['courses'] = [
  { id: 11, name: 'القانون المدني - الالتزامات' },
  { id: 12, name: 'PHTH 418L - Neuromuscular Physical Therapy II Laboratory - Section B3 - Debbieh Campus (Fall 2026/2027, Tuesday 14:00-17:00)' },
  { id: 13, name: 'Course 13' },
  { id: 14, name: 'Civilisation française moderne et contemporaine' },
  { id: 15, name: 'Anatomy & Physiology', ended: true },
  { id: 16, name: 'General English', ended: true },
];

// Second-year dentistry: for checking that noodle works out the earlier semesters.
const DENT_COURSES: MaterialState['courses'] = ['BIOM225 - Beirut', 'FPRO223 - Beirut', 'Applied Microbiology and Infection Control', 'Oral Biology 1', 'PATH223 - Beirut', 'OPER223 - Beirut'].map((name, i) => ({ id: 21 + i, name }));

/** Sample "New material" for screenshots: a few unread, a few already seen. */
export function demoMaterial(): MaterialState {
  if (DEMO === 'new') return { checkedAt: Date.now(), courses: [], seenCourses: [], seenModules: [], items: [] };
  if (DEMO === 'odd') return { checkedAt: Date.now(), courses: ODD_COURSES, seenCourses: ODD_COURSES.map((c) => c.id), seenModules: [], items: [] };
  if (DEMO === 'dent') return { checkedAt: Date.now(), courses: DENT_COURSES, seenCourses: DENT_COURSES.map((c) => c.id), seenModules: [], items: [] };
  const ago = (hours: number) => Date.now() - hours * 60 * 60 * 1000;
  const item = (cmid: number, courseId: number, courseName: string, name: string, modname: string, hours: number, read = false, kind: MaterialItem['kind'] = 'new'): MaterialItem => ({
    key: String(cmid), cmid, courseId, courseName, name, modname, url: `${MOODLE_URL}/mod/${modname}/view.php?id=${cmid}`, kind, at: ago(hours), read,
  });
  const inDays = (days: number, h: number, m = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d.getTime();
  };
  const post = (id: number, courseId: number, courseName: string, name: string, author: string, excerpt: string, hours: number, read = false, exam?: number): MaterialItem => ({
    ...item(0, courseId, courseName, name, 'announcement', hours, read),
    exam: exam ? { at: exam, hasTime: true } : undefined,
    key: `post:${id}`,
    author,
    excerpt,
    url: `${MOODLE_URL}/mod/forum/discuss.php?d=${id}`,
  });
  const items = [
    post(901, 1, 'General Physics', 'Final Exam: Tuesday 22/12 at 8h30', 'Dr. Physics', 'Dear students, the final exam covers chapters 1 to 9. Bring your calculator and student ID.', 1, false, inDays(4, 8, 30)),
    post(902, 3, 'Calculus & Analytical geometry', 'Make-up Exams', 'Dr. Calculus', 'The make-up exams will be held next week in room B204. Check the list of students below.', 26, true, inDays(1, 12)),
    item(107, 1, 'General Physics', 'Midterm 2 Grades', 'url', 0.5),
    item(101, 1, 'General Physics', 'Recorded Lecture 5: Exercises Part 2', 'url', 2),
    item(102, 1, 'General Physics', 'Solution Assignment Mirrors and Lens', 'url', 3),
    item(103, 4, 'General English Advanced', 'ENGL001 Final Exam Reminder', 'page', 20),
    item(104, 3, 'Calculus & Analytical geometry', 'Chapter 6 slides', 'resource', 30, false, 'updated'),
    item(105, 1, 'General Physics', 'Extra Exercises: Optics Problems', 'url', 52, true),
    item(106, 2, 'Principles of Chemistry Lab.', 'Lab manual', 'folder', 80, true),
  ];
  const courses = [
    { id: 1, name: 'General Physics' },
    { id: 2, name: 'Principles of Chemistry Lab.' },
    { id: 3, name: 'Calculus & Analytical geometry' },
    { id: 4, name: 'General English Advanced' },
    { id: 5, name: 'Introduction to Programming' },
  ];
  return { checkedAt: ago(0.2), courses, seenCourses: [1, 2, 3, 4, 5], seenModules: items.map((i) => i.cmid), items };
}

/** A sample course with every kind of item, for checking the course screen. */
export function demoCourse(courseId: number): import('../moodle/course').CourseContent {
  const file = (name: string, size: number, mime = 'application/pdf') => ({ name, size, mime, url: `${MOODLE_URL}/webservice/pluginfile.php/1/${name}`, modifiedAt: 0 });
  const item = (cmid: number, name: string, modname: string, kind: import('../moodle/course').CourseItemKind, extra: object = {}) => ({
    cmid, instance: cmid, name, modname, kind, description: '', files: [], ...extra,
  });
  return {
    courseId,
    fetchedAt: Date.now(),
    sections: [
      {
        id: 1,
        name: 'General',
        summary: 'Lectures are recorded and posted here every week.',
        items: [
          item(900, 'Announcements', 'forum', 'forum'),
          item(110, 'Course Layout', 'resource', 'file', { files: [file('Course Layout - MATH 241.pdf', 399_000)] }),
        ],
      },
      {
        id: 2,
        name: 'Chapter 9: Electric Field',
        summary: '',
        items: [
          item(101, 'Recorded Lecture 5: Exercises Part 2', 'url', 'link', { link: 'https://baudom-my.sharepoint.com/:v:/g/demo' }),
          item(111, 'Chapter 9 slides', 'folder', 'folder', { files: [file('Part 1.pdf', 1_200_000), file('Part 2.pptx', 3_100_000, 'application/vnd.ms-powerpoint')] }),
          item(103, 'Week 4 Assessment', 'page', 'page'),
          item(112, 'Extra exercises', 'url', 'link', { link: 'https://drive.google.com/file/d/demo' }),
          item(113, 'Note', 'label', 'label', { description: 'The quiz on chapter 9 moves to Thursday.' }),
          item(114, 'Assignment Chapter 9', 'assign', 'assign'),
          item(115, 'Virtual lab', 'lti', 'other'),
        ],
      },
    ],
  };
}
