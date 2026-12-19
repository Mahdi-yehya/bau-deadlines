// Each course's look: a subject icon (guessed from its name, changeable) and a noodle
// pattern on a yellow or ink tile. Pure logic, so it can be unit-tested. The drawing is in
// src/components/CourseArt.tsx. Only brand colours: courses differ by icon and pattern.

export const COURSE_ICONS = [
  'atom',
  'flask',
  'sigma',
  'code',
  'book',
  'languages',
  'dna',
  'microscope',
  'cpu',
  'calculator',
  'briefcase',
  'scale',
  'building',
  'stethoscope',
  'pill',
  'brain',
  'globe',
  'palette',
  'music',
  'notebook',
] as const;

export type CourseIcon = (typeof COURSE_ICONS)[number];

export const PATTERNS = ['waves', 'dots', 'stripes', 'zigzag', 'rings', 'grid'] as const;
export type Pattern = (typeof PATTERNS)[number];

export type Tone = 'noodle' | 'ink';

// First match wins, so specific subjects come before general words like "lab".
// Arabic names are matched too, for courses taught in Arabic.
const RULES: [RegExp, CourseIcon][] = [
  [/physics|فيزياء/i, 'atom'],
  [/chem|كيمياء/i, 'flask'],
  [/telecom|wireless|antenna/i, 'cpu'],
  [/calculus|math|algebra|statistic|geometry|differential eq|numerical|discrete struct|topology|probability|رياضيات|إحصاء|تفاضل/i, 'sigma'],
  [/program|comput|software|cmps|coding|algorithm|data struct|database|operating system|machine learning|deep learning|artificial intel|\bweb|برمجة|حاسوب/i, 'code'],
  [/arabic|french|german|translation|عربي|فرنس|ترجمة/i, 'languages'],
  [/english|writing|literature|communication|إنجليزي|أدب/i, 'book'],
  [/bio|genetic|anatomy|أحياء/i, 'dna'],
  [/electr|circuit|digital|signal|embedded|كهرباء|إلكترون/i, 'cpu'],
  [/account|financ|econom|محاسبة|اقتصاد/i, 'calculator'],
  [/business|manag|market|إدارة|تسويق/i, 'briefcase'],
  [/\blaw|legal|قانون|حقوق/i, 'scale'],
  [/architect|civil(?!i[sz])|construction|urban|عمارة|مدني/i, 'building'],
  [/\bdrugs?\b|pharma|صيدلة/i, 'pill'],
  [/medic|clinic|nurs|health|dental|dentist|orthodon|surg|patholog|physical therapy|physiotherap|nutrition|patient|الطب|تمريض/i, 'stethoscope'],
  [/psych|neuro|علم النفس/i, 'brain'],
  [/history|geograph|social|sociolog|civili[sz]ation|politic|تاريخ|جغرافيا/i, 'globe'],
  [/\barts?\b|design|drawing|فنون|تصميم/i, 'palette'],
  [/music|موسيقى/i, 'music'],
  [/lab\b|مختبر/i, 'microscope'],
];

/** The icon noodle picks for a course from its name; 'notebook' when nothing matches. */
export function guessIcon(name: string): CourseIcon {
  for (const [re, icon] of RULES) if (re.test(name)) return icon;
  return 'notebook';
}

/** A course code written in its name, e.g. "CHEM241 - Beirut" → "CHEM 241". */
export function courseCode(name: string): string | null {
  const m = /\b([A-Z]{3,5})\s?-?(\d{3})\b/.exec(name);
  return m ? `${m[1]} ${m[2]}` : null;
}

/**
 * The course's pattern and tile colour. Fixed by its Moodle id, so a course always looks
 * the same. Neighbours in a list are spread across all 12 looks by a small hash.
 */
export function courseLook(courseId: number): { pattern: Pattern; tone: Tone } {
  const h = Math.abs(Math.imul(courseId ^ 0x5bd1e995, 0x27d4eb2d)) >>> 0;
  return { pattern: PATTERNS[h % PATTERNS.length], tone: (h >> 8) % 2 === 0 ? 'noodle' : 'ink' };
}

/** Your own icon if you picked one, else noodle's guess. */
export function iconFor(course: { id: number; name: string }, picked: Record<number, CourseIcon>): CourseIcon {
  return picked[course.id] ?? guessIcon(course.name);
}
