// The demo's made-up courses. Nothing here comes from BAU. Dates are counted from today, so it
// never looks out of date. Pure, so a test can check that everything you can tap leads somewhere.
import { emptyDoctors, linesOf, saveReading, type DoctorsState } from '../doctors/doctors.ts';
import type { MaterialItem, MaterialState } from '../material/inbox';
import type { SiteInfo } from '../moodle/api';
import type { CourseContent, CourseFile, CourseItem } from '../moodle/course';
import type { Discussion, Post } from '../moodle/courseFetch';
import type { Deadline } from '../moodle/deadlines';
import { htmlToText } from '../utils/decodeEntities.ts';
import type { DemoKind } from './mode';

const HOUR = 3600_000;

export const demoUser: SiteInfo = { userid: 0, fullname: 'Demo student', sitename: 'Made-up courses, nothing from BAU' };

const PHYSICS = { id: 1, name: 'General Physics' };
const CHEMISTRY = { id: 2, name: 'Principles of Chemistry Lab.' };
const CALCULUS = { id: 3, name: 'Calculus & Analytical geometry' };
const ENGLISH = { id: 4, name: 'General English Advanced' };
const PROGRAMMING = { id: 5, name: 'Introduction to Programming' };
const COURSES: MaterialState['courses'] = [PHYSICS, CHEMISTRY, CALCULUS, ENGLISH, PROGRAMMING];

/** `days` days from today at h:m. Midnight tonight is day 1 at 0:00. */
function inDays(days: number, h = 0, m = 0): number {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

// --- Announcements ---------------------------------------------------------------------------

type DemoPost = { id: number; forum: number; course: { id: number; name: string }; title: string; author: string; html: string; postedAt: number; read: boolean; exam?: number };

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function demoNews(): DemoPost[] {
  const final = inDays(4, 8, 30);
  const makeup = inDays(2, 12);
  const { off, lab } = demoLab();
  const day = (at: number) => `${DAYS[new Date(at).getDay()]} ${new Date(at).getDate()}/${new Date(at).getMonth() + 1}`;
  const ago = (hours: number) => Date.now() - hours * HOUR;
  return [
    {
      id: 901, forum: 910, course: PHYSICS, author: 'Physics instructor', postedAt: ago(1), read: false, exam: final,
      title: `Final Exam: ${day(final)} at 8h30`,
      html: '<p>Dear students,</p><p>The final exam covers chapters 1 to 9.</p><ul><li>Bring your calculator.</li><li>Bring your student ID.</li></ul>',
    },
    {
      id: 902, forum: 930, course: CALCULUS, author: 'Calculus instructor', postedAt: ago(26), read: true, exam: makeup,
      title: `Make-up Exam: ${day(makeup)} at 12h`,
      html: '<p>The make-up exam is in room B204 and covers chapters 4 to 6.</p>',
    },
    {
      id: 903, forum: 940, course: ENGLISH, author: 'English instructor', postedAt: ago(50), read: true,
      title: 'Essay topics are posted',
      html: '<p>Choose one of the three topics in the essay guide and write 400 to 500 words.</p>',
    },
    {
      id: 904, forum: 920, course: CHEMISTRY, author: 'Lab instructor', postedAt: ago(30), read: true,
      title: 'Lab changes',
      html: `<p>There is no lab on ${day(off)}.</p><p>On ${day(lab)} at 14h, bring your lab coat and goggles to room C105.</p>`,
    },
  ];
}

const demoLab = () => ({ off: inDays(3), lab: inDays(5, 14) });

/**
 * "From your doctors" in the demo: written in advance, no AI. Dates count from today, so only the
 * choices someone made are taken from `saved`.
 */
export function demoDoctors(kind: DemoKind, saved: DoctorsState | null): DoctorsState {
  if (kind === 'new' || kind === 'odd' || kind === 'dent') return saved ?? emptyDoctors;
  if (saved && !saved.on) return { ...saved, posts: {} }; // switched off: no samples
  const iso = (at: number) => {
    const d = new Date(at);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const { off, lab } = demoLab();
  const found: Record<number, unknown[]> = {
    901: [{ line: 0, kind: 'exam', title: 'Final exam', details: 'Chapters 1 to 9. Calculator and student ID', date: iso(inDays(4)), time: '08:30' }],
    904: [
      { line: 1, kind: 'cancelled', title: 'No lab', details: null, date: iso(off), time: null },
      { line: 2, kind: 'bring', title: 'Lab coat and goggles', details: 'Room C105', date: iso(lab), time: '14:00' },
    ],
  };
  const posts = demoNews()
    .filter((p) => found[p.id])
    .map((p) => ({ id: p.id, courseId: p.course.id, courseName: p.course.name, title: p.title, html: p.html, postedAt: p.postedAt }));
  let state: DoctorsState = { ...emptyDoctors, on: saved?.on ?? true, asked: saved?.asked ?? true };
  for (const post of posts) state = saveReading(state, { post, lines: linesOf(post.title, post.html), hash: 'demo' }, found[post.id]);
  for (const [id, p] of Object.entries(state.posts)) {
    const before = saved?.posts[id]?.items ?? [];
    state.posts[id] = { ...p, items: p.items.map((i) => ({ ...i, status: before.find((b) => b.id === i.id)?.status ?? i.status })) };
  }
  return state;
}

export function demoDiscussions(forumId: number): Discussion[] {
  return demoNews()
    .filter((p) => p.forum === forumId)
    .map((p) => ({ id: p.id, title: p.title, author: p.author, postedAt: p.postedAt, replies: 0 }));
}

export function demoPosts(id: number): Post[] {
  return demoNews()
    .filter((p) => p.id === id)
    .map((p) => ({ id: p.id, subject: p.title, author: p.author, postedAt: p.postedAt, html: p.html, files: [] }));
}

// --- Deadlines -------------------------------------------------------------------------------

type Assignment = { cmid: number; course: { id: number; name: string }; title: string; dueAt: number; html: string };

function assignments(): Assignment[] {
  return [
    { cmid: 121, course: PHYSICS, title: 'Assignment 6: Sound Waves', dueAt: inDays(1), html: '<p>Solve problems 1 to 8 from chapter 7. Show your steps and write the units.</p>' },
    { cmid: 221, course: CHEMISTRY, title: 'Lab report 4', dueAt: inDays(2, 8), html: '<p>Write up the titration experiment: aim, method, results and what could have gone wrong.</p>' },
    { cmid: 321, course: CALCULUS, title: 'Assignment 2', dueAt: inDays(4), html: '<p>Integration by parts: exercises 5 to 15, odd numbers only.</p>' },
    { cmid: 122, course: PHYSICS, title: 'Chapter 8: Mirrors and Lens', dueAt: inDays(6), html: '<p>Draw the ray diagrams for problems 2, 4 and 6.</p>' },
    { cmid: 421, course: ENGLISH, title: 'Essay draft', dueAt: inDays(12), html: '<p>A first draft of 400 to 500 words on one of the three topics.</p>' },
  ];
}

export function demoDeadlines(kind: DemoKind): Deadline[] {
  if (kind === 'empty' || kind === 'new') return [];
  if (kind === 'odd') {
    return [
      { key: 'odd:1', courseId: 0, courseName: '', title: 'A date that belongs to no course', dueAt: inDays(1) / 1000, url: '' },
      { key: 'odd:2', courseId: 11, courseName: ODD_COURSES[0].name, title: 'تسليم البحث النهائي', dueAt: inDays(3, 9) / 1000, url: '' },
      { key: 'odd:3', courseId: 12, courseName: ODD_COURSES[1].name, title: 'Case presentation: interprofessional management of a patient with multiple chronic conditions (group 4B, resubmission)', dueAt: inDays(4, 14) / 1000, url: '' },
    ];
  }
  return assignments().map((a) => ({
    key: `demo:${a.cmid}`, courseId: a.course.id, courseName: a.course.name, title: a.title, dueAt: a.dueAt / 1000, cmid: a.cmid, url: '',
  }));
}

export function demoAssignment(cmid: number): { name: string; html: string; dueAt: number; files: CourseFile[] } | null {
  const a = assignments().find((x) => x.cmid === cmid);
  return a ? { name: a.title, html: a.html, dueAt: a.dueAt / 1000, files: [] } : null;
}

const PAGES: Record<number, { name: string; html: string }> = {
  103: {
    name: 'Week 4 Assessment',
    html:
      '<p>The week 4 assessment covers chapters 7 to 9. Answer all questions and show your steps.</p>' +
      '<ul><li>Duration: 45 minutes</li><li>Bring your calculator</li></ul>' +
      '<p>To practise: <a href="https://openstax.org/details/books/college-physics-2e">College Physics, the free textbook</a></p>',
  },
  403: { name: 'How the final is marked', html: '<p>Reading 40%, writing 40%, vocabulary 20%. You have two hours.</p>' },
  503: { name: 'Setting up Python', html: '<p>Install Python, open the editor and run your first program: one line that prints your name.</p>' },
};

export const demoPage = (cmid: number) => PAGES[cmid] ?? null;

// --- Updates ---------------------------------------------------------------------------------

// Two sets that only development builds use: long, Arabic and unnamed courses, and second-year dentistry.
const ODD_COURSES: MaterialState['courses'] = [
  { id: 11, name: 'القانون المدني - الالتزامات' },
  { id: 12, name: 'PHTH 418L - Neuromuscular Physical Therapy II Laboratory - Section B3 - Debbieh Campus (Fall 2026/2027, Tuesday 14:00-17:00)' },
  { id: 13, name: 'Course 13' },
  { id: 14, name: 'Civilisation française moderne et contemporaine' },
  { id: 15, name: 'Anatomy & Physiology', ended: true },
  { id: 16, name: 'General English', ended: true },
];
const DENT_COURSES: MaterialState['courses'] = ['BIOM225 - Beirut', 'FPRO223 - Beirut', 'Applied Microbiology and Infection Control', 'Oral Biology 1', 'PATH223 - Beirut', 'OPER223 - Beirut'].map((name, i) => ({ id: 21 + i, name }));

/** "New material": a few unread, a few already seen. */
export function demoMaterial(kind: DemoKind): MaterialState {
  const only = (courses: MaterialState['courses']): MaterialState => ({ checkedAt: Date.now(), courses, seenCourses: courses.map((c) => c.id), seenModules: [], items: [] });
  if (kind === 'new') return only([]);
  if (kind === 'odd') return only(ODD_COURSES);
  if (kind === 'dent') return only(DENT_COURSES);

  const item = (cmid: number, course: { id: number; name: string }, name: string, modname: string, hours: number, read = false, change: MaterialItem['kind'] = 'new'): MaterialItem => ({
    key: String(cmid), cmid, courseId: course.id, courseName: course.name, name, modname, url: '', kind: change, at: Date.now() - hours * HOUR, read,
  });
  const posts = demoNews().map((p): MaterialItem => ({
    key: `post:${p.id}`, cmid: 0, courseId: p.course.id, courseName: p.course.name, name: p.title, modname: 'announcement', url: '', kind: 'new',
    at: p.postedAt, read: p.read, author: p.author, excerpt: htmlToText(p.html), exam: p.exam ? { at: p.exam, hasTime: true } : undefined,
  }));
  const items = [
    ...posts,
    item(107, PHYSICS, 'Midterm 2 Grades', 'resource', 0.5),
    item(101, PHYSICS, 'Chapter 7 slides: Sound', 'resource', 2),
    item(102, PHYSICS, 'College Physics, the free textbook', 'url', 3),
    item(403, ENGLISH, 'How the final is marked', 'page', 20),
    item(301, CALCULUS, 'Chapter 6 slides', 'resource', 30, false, 'updated'),
    item(103, PHYSICS, 'Week 4 Assessment', 'page', 52, true),
    item(201, CHEMISTRY, 'Lab manual', 'folder', 80, true),
  ];
  return { checkedAt: Date.now(), courses: COURSES, seenCourses: COURSES.map((c) => c.id), seenModules: items.map((i) => i.cmid), items };
}

// --- Inside a course -------------------------------------------------------------------------

/** Files have no address: noodle writes a sample page when you open one (files/files.ts). */
const file = (name: string): CourseFile => ({ name, size: 1500, mime: 'application/pdf', url: `demo:${name}`, modifiedAt: 0 });

const make = (cmid: number, name: string, modname: string, kind: CourseItem['kind'], extra: Partial<CourseItem> = {}): CourseItem => ({
  cmid, instance: cmid, name, modname, kind, description: '', files: [], ...extra,
});
const pdf = (cmid: number, name: string, fileName: string) => make(cmid, name, 'resource', 'file', { files: [file(fileName)] });
const link = (cmid: number, name: string, url: string) => make(cmid, name, 'url', 'link', { link: url });
const page = (cmid: number) => make(cmid, PAGES[cmid].name, 'page', 'page');
const news = (cmid: number) => make(cmid, 'Announcements', 'forum', 'forum');
const note = (cmid: number, description: string) => make(cmid, 'Note', 'label', 'label', { description });
const work = (cmid: number) => make(cmid, assignments().find((a) => a.cmid === cmid)!.title, 'assign', 'assign');

type Sections = [name: string, summary: string, items: CourseItem[]][];

function sectionsOf(courseId: number): Sections {
  switch (courseId) {
    case CHEMISTRY.id:
      return [
        ['General', 'One experiment a week. Read the manual before you come.', [news(920), make(201, 'Lab manual', 'folder', 'folder', { files: [file('Safety rules.pdf'), file('Experiments 1 to 5.pdf')] })]],
        ['Experiment 4: Titration', '', [link(202, 'Acid and base simulation', 'https://phet.colorado.edu/en/simulations/acid-base-solutions'), work(221)]],
      ];
    case CALCULUS.id:
      return [
        ['General', '', [news(930), link(302, 'Calculus Volume 1, the free textbook', 'https://openstax.org/details/books/calculus-volume-1')]],
        ['Chapter 6: Integration', '', [pdf(301, 'Chapter 6 slides', 'Chapter 6.pdf'), work(321)]],
      ];
    case ENGLISH.id:
      return [
        ['General', '', [news(940), page(403)]],
        ['Essay', 'Write 400 to 500 words on one topic.', [pdf(401, 'Essay guide', 'Essay guide.pdf'), link(402, 'Help with academic writing', 'https://owl.purdue.edu/owl/general_writing/'), work(421)]],
      ];
    case PROGRAMMING.id:
      return [
        ['Week 1: First steps', '', [page(503), link(501, 'The Python tutorial', 'https://docs.python.org/3/tutorial/')]],
        ['Week 2: Loops', '', [pdf(502, 'Loops: exercises', 'Loops exercises.pdf'), note(504, 'Finish exercises 1 to 5 before the next lab.')]],
      ];
    default:
      return [
        ['General', 'Slides are posted here every week.', [news(910), pdf(110, 'Course outline', 'Course outline.pdf'), pdf(107, 'Midterm 2 Grades', 'Midterm 2 grades.pdf')]],
        [
          'Chapters 7 to 9',
          '',
          [
            pdf(101, 'Chapter 7 slides: Sound', 'Chapter 7.pdf'),
            link(102, 'College Physics, the free textbook', 'https://openstax.org/details/books/college-physics-2e'),
            page(103),
            note(104, 'The quiz on chapter 9 moves to Thursday.'),
            work(121),
            work(122),
          ],
        ],
      ];
  }
}

export function demoCourse(courseId: number): CourseContent {
  return { courseId, fetchedAt: Date.now(), sections: sectionsOf(courseId).map(([name, summary, items], i) => ({ id: i + 1, name, summary, items })) };
}
