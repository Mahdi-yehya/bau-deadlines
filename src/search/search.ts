// Search across every course noodle has saved on the phone. Pure logic, so it can be
// unit-tested: no network, so it works offline and answers as you type.

import type { CourseContent, CourseFile, CourseItem } from '../moodle/course.ts';

export type SearchDoc = {
  key: string;
  courseId: number;
  courseName: string;
  section: string;
  title: string;
  /** Extra words that also match: descriptions, file names inside, a post's excerpt. */
  text: string;
  target:
    | { type: 'item'; item: CourseItem }
    | { type: 'file'; file: CourseFile; folder: CourseItem }
    | { type: 'post'; id: number; author?: string };
};

export type PostInput = { id: number; courseId: number; courseName: string; title: string; excerpt?: string; author?: string };

/** One list of everything searchable: each activity, each file inside a folder, and announcements. */
export function buildDocs(courses: { content: CourseContent; name: string }[], posts: PostInput[]): SearchDoc[] {
  const docs: SearchDoc[] = [];
  for (const { content, name } of courses) {
    for (const s of content.sections) {
      for (const item of s.items) {
        const base = { courseId: content.courseId, courseName: name, section: s.name };
        if (item.kind === 'label') continue; // headings and notes on the course page, nothing to open
        docs.push({
          ...base,
          key: `item:${content.courseId}:${item.cmid}`,
          title: item.name,
          text: [item.description, ...item.files.map((f) => f.name)].join(' '),
          target: { type: 'item', item },
        });
        // Files in a folder are searchable on their own ("Part 2.pptx" in "Chapter 9 slides").
        if (item.kind === 'folder') {
          for (const f of item.files) {
            docs.push({ ...base, key: `file:${content.courseId}:${item.cmid}:${f.url}`, title: f.name, text: item.name, target: { type: 'file', file: f, folder: item } });
          }
        }
      }
    }
  }
  for (const p of posts) {
    docs.push({
      key: `post:${p.id}`,
      courseId: p.courseId,
      courseName: p.courseName,
      section: '',
      title: p.title,
      text: p.excerpt ?? '',
      target: { type: 'post', id: p.id, author: p.author },
    });
  }
  return docs;
}

/**
 * Lower case, no accents or Arabic diacritics, one spelling for Arabic letters that are
 * often typed either way (أ إ آ → ا, ة → ه, ى → ي), punctuation as spaces.
 */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٕـ]/g, '') // accents, Arabic diacritics and hamza marks
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const words = (s: string) => normalize(s).split(' ').filter(Boolean);

/** Score of one search word against one field's words: whole word beats start of a word. */
function hit(term: string, fieldWords: string[], whole: number, prefix: number): number {
  let best = 0;
  for (const w of fieldWords) {
    if (w === term) return whole;
    if (prefix > best && w.startsWith(term)) best = prefix;
  }
  return best;
}

/**
 * Every word you type must match the start of a word somewhere (title, course, section or
 * text). Best matches first: title over course or section over description.
 */
export function search(docs: SearchDoc[], query: string, limit = 60): SearchDoc[] {
  const terms = words(query);
  if (!terms.length) return [];
  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const title = words(doc.title);
    const course = words(doc.courseName);
    const section = words(doc.section);
    const text = words(doc.text);
    let score = 0;
    let all = true;
    for (const term of terms) {
      const s = Math.max(hit(term, title, 14, 10), hit(term, course, 4, 3), hit(term, section, 4, 3), hit(term, text, 2, 1));
      if (!s) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) scored.push({ doc, score: score + (doc.target.type === 'post' ? 1 : 0) });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
    .slice(0, limit)
    .map((s) => s.doc);
}
