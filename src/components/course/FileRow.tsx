import { useState } from 'react';
import { File as FileIcon, FileImage, FileSpreadsheet, FileText, GraduationCap, Presentation } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { strings } from '../../data/en/strings';
import { openCourseFile, useFileState } from '../../files/files';
import { isGrade } from '../../material/inbox';
import { fileMeta, type CourseFile } from '../../moodle/course';
import { haptic } from '../../utils/haptics';
import { ItemRow } from './ItemRow';

function iconFor(f: CourseFile) {
  const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
  if (f.mime === 'application/pdf' || ['doc', 'docx', 'txt', 'rtf'].includes(ext)) return FileText;
  if (['ppt', 'pptx', 'key'].includes(ext)) return Presentation;
  if (['xls', 'xlsx', 'csv'].includes(ext)) return FileSpreadsheet;
  if (f.mime.startsWith('image/')) return FileImage;
  return FileIcon;
}

/** A Moodle file. The first tap downloads it to the phone; after that it opens offline. */
export function FileRow({ file, title, isNew, onOpened }: { file: CourseFile; title?: string; isNew?: boolean; onOpened?: () => void }) {
  const t = strings.course;
  const { token } = useAuth();
  const state = useFileState(file);
  const [failed, setFailed] = useState(false);

  const open = async () => {
    if (!token || state === 'downloading') return;
    haptic.tap();
    setFailed(false);
    try {
      await openCourseFile(token, file);
      onOpened?.();
    } catch {
      setFailed(true);
      haptic.warning();
    }
  };

  const name = title ?? file.name;
  const grade = isGrade({ name });
  const meta = failed
    ? t.downloadFailed
    : state === 'downloading'
      ? t.downloading
      : [grade ? strings.material.gradeBadge : null, fileMeta(file), state === 'saved' ? t.saved : null].filter(Boolean).join(' · ');

  return (
    <ItemRow
      icon={grade ? GraduationCap : iconFor(file)}
      title={name}
      meta={meta}
      metaStrong={failed || state === 'downloading'}
      isNew={isNew}
      accessibilityHint={t.opensFile}
      onPress={open}
    />
  );
}
