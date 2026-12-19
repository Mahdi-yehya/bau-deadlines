import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Directory, File, Paths } from 'expo-file-system';
import { strings } from '../data/en/strings';
import { DEMO_TOKEN } from '../demo/mode';
import { samplePdf } from '../demo/pdf';
import type { CourseFile } from '../moodle/course';
import { brand } from '../theme/tokens';

/**
 * Moodle files saved on the phone: downloaded the first time you open one, then offline.
 * They live in noodle's own documents folder, which "Log out and delete my data" removes.
 * The token is added to the address only for the download itself and is never stored.
 */

const isWeb = Platform.OS === 'web';
const folder = () => new Directory(Paths.document, 'noodle-files');

/** One local name per Moodle file version: a doctor replacing the file means a fresh download. */
function localFile(f: CourseFile): File {
  const safe = f.name.replace(/[^\w.\- ]+/g, '_').slice(-80);
  let hash = 0;
  for (const ch of f.url) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return new File(folder(), `${(hash >>> 0).toString(36)}-${Math.floor(f.modifiedAt / 1000)}-${safe}`);
}

// Which files are on the phone, or downloading, so rows can say "Saved" or "Downloading…".
type FileState = 'saved' | 'downloading';
const states = new Map<string, FileState>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function useFileState(f: CourseFile): FileState | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      const known = states.get(f.url);
      if (known) return known;
      if (isWeb) return null;
      try {
        return localFile(f).exists ? 'saved' : null;
      } catch {
        return null;
      }
    },
  );
}

const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

/**
 * Opens a Moodle file inside noodle: downloads it if needed, then shows it in the
 * system viewer (Quick Look on iPhone: PDF, Word, PowerPoint, images).
 */
export async function openCourseFile(token: string, f: CourseFile): Promise<void> {
  if (isWeb) {
    // Development preview in a browser only: there is no file viewer there.
    return;
  }
  const file = localFile(f);
  if (!file.exists) {
    states.set(f.url, 'downloading');
    emit();
    try {
      const dir = folder();
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      if (token === DEMO_TOKEN) {
        await file.write(samplePdf(f.name.replace(/\.pdf$/, ''), [...strings.demo.file]));
      } else {
        const url = new URL(f.url);
        url.searchParams.set('token', token);
        await File.downloadFileAsync(url.toString(), file, { idempotent: true });
      }
    } catch (e) {
      states.delete(f.url);
      emit();
      throw e;
    }
  }
  states.set(f.url, 'saved');
  emit();
  const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
  await File.preview(file, { title: f.name, mimeType: f.mime !== 'application/octet-stream' ? f.mime : MIME_BY_EXT[ext] });
}

/** For "Log out and delete my data". */
export function deleteAllFiles(): void {
  states.clear();
  emit();
  if (isWeb) return;
  try {
    const dir = folder();
    if (dir.exists) dir.delete();
  } catch {
    // nothing saved yet
  }
}

/** SharePoint, Google Drive and other outside links open in a browser sheet over noodle. */
export async function openLink(url: string): Promise<void> {
  if (isWeb) {
    window.open(url, '_blank', 'noopener');
    return;
  }
  await WebBrowser.openBrowserAsync(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    controlsColor: brand.ink,
    toolbarColor: brand.paper,
    dismissButtonStyle: 'close',
    showTitle: true,
    enableDefaultShareMenuItem: false,
  });
}
