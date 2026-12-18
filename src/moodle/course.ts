import { decodeEntities, htmlToText } from '../utils/decodeEntities.ts';

/**
 * One course's full content, as noodle shows it inside the app.
 * Comes from core_course_get_contents (checked on BAU with check-content.mjs: all 7 courses).
 */

export type CourseFile = {
  name: string;
  size: number; // bytes
  mime: string;
  /** Moodle's file address, without the token. The token is added only at download time. */
  url: string;
  modifiedAt: number; // ms
};

export type CourseItemKind = 'file' | 'folder' | 'page' | 'link' | 'forum' | 'assign' | 'label' | 'other';

export type CourseItem = {
  cmid: number;
  instance: number;
  name: string;
  modname: string;
  kind: CourseItemKind;
  /** Plain-text description (labels show this as their text). */
  description: string;
  files: CourseFile[];
  /** For links: the outside address (SharePoint, Google Drive…). */
  link?: string;
};

export type CourseSection = { id: number; name: string; summary: string; items: CourseItem[] };
export type CourseContent = { courseId: number; sections: CourseSection[]; fetchedAt: number };

type RawContent = {
  type: string;
  filename?: string;
  filepath?: string;
  filesize?: number;
  fileurl?: string;
  mimetype?: string;
  timemodified?: number;
};
export type RawSection = {
  id: number;
  name?: string;
  summary?: string;
  uservisible?: boolean;
  modules?: {
    id: number;
    instance?: number;
    name: string;
    modname: string;
    description?: string;
    uservisible?: boolean;
    contents?: RawContent[];
  }[];
};

function toFile(c: RawContent): CourseFile | null {
  if (c.type !== 'file' || !c.fileurl) return null;
  const folder = c.filepath && c.filepath !== '/' ? c.filepath.replace(/^\/|\/$/g, '') + '/' : '';
  return {
    name: decodeEntities(folder + (c.filename ?? 'file')),
    size: c.filesize ?? 0,
    mime: c.mimetype ?? 'application/octet-stream',
    url: c.fileurl,
    modifiedAt: (c.timemodified ?? 0) * 1000,
  };
}

function kindOf(modname: string, files: CourseFile[], link?: string): CourseItemKind {
  switch (modname) {
    case 'resource':
      return files.length > 1 ? 'folder' : files.length === 1 ? 'file' : 'other';
    case 'folder':
      return 'folder';
    case 'page':
      return 'page';
    case 'url':
      return link ? 'link' : 'other';
    case 'forum':
      return 'forum';
    case 'assign':
      return 'assign';
    case 'label':
      return 'label';
    default:
      return 'other';
  }
}

/** Turns Moodle's answer into sections with only what a student can open. Pure, so it is tested. */
export function parseCourse(courseId: number, raw: RawSection[], now = Date.now()): CourseContent {
  const sections: CourseSection[] = [];
  for (const s of raw) {
    if (s.uservisible === false) continue;
    const items: CourseItem[] = [];
    for (const m of s.modules ?? []) {
      if (m.uservisible === false) continue;
      const files = (m.contents ?? []).map(toFile).filter((f): f is CourseFile => f !== null);
      const link = m.modname === 'url' ? m.contents?.find((c) => c.type === 'url')?.fileurl : undefined;
      const kind = kindOf(m.modname, files, link);
      const description = htmlToText(m.description ?? '');
      if (kind === 'label' && !description) continue;
      items.push({
        cmid: m.id,
        instance: m.instance ?? 0,
        name: decodeEntities(m.name),
        modname: m.modname,
        kind,
        description,
        files,
        link,
      });
    }
    const summary = htmlToText(s.summary ?? '');
    if (!items.length && !summary) continue; // empty weeks
    sections.push({ id: s.id, name: decodeEntities(s.name ?? ''), summary, items });
  }
  return { courseId, sections, fetchedAt: now };
}

export function findItem(content: CourseContent | null | undefined, cmid: number): CourseItem | undefined {
  for (const s of content?.sections ?? []) for (const i of s.items) if (i.cmid === cmid) return i;
  return undefined;
}

/** "SharePoint" instead of "baudom-my.sharepoint.com", so students know where a link goes. */
export function linkSource(url: string | undefined): string {
  if (!url) return '';
  let host = '';
  try {
    host = new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
  if (host.endsWith('sharepoint.com') || host.endsWith('onedrive.live.com') || host === '1drv.ms') return 'OneDrive';
  if (host === 'drive.google.com') return 'Google Drive';
  if (host === 'docs.google.com') return 'Google Docs';
  if (host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com') return 'YouTube';
  if (host.endsWith('teams.microsoft.com')) return 'Teams';
  return host;
}

/** "PDF · 390 KB" */
export function fileMeta(f: CourseFile): string {
  const ext = f.name.includes('.') ? f.name.split('.').pop()!.toUpperCase() : '';
  const kind = f.mime === 'application/pdf' ? 'PDF' : ext || 'File';
  const size = f.size >= 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`;
  return `${kind} · ${size}`;
}
