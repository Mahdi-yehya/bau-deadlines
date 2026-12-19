import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { FileRow } from '../components/course/FileRow';
import { RichText } from '../components/course/RichText';
import { SubScreen } from '../components/course/SubScreen';
import { SkeletonBlock } from '../components/Skeleton';
import { StateMessage } from '../components/StateMessage';
import { DEMO } from '../config';
import { strings } from '../data/en/strings';
import { MoodleError } from '../moodle/api';
import type { CourseFile } from '../moodle/course';
import { fetchAssignment, fetchPage } from '../moodle/courseFetch';
import { space } from '../theme';
import { describeDue } from '../utils/dueText';
import { haptic } from '../utils/haptics';

type Doc = { name: string; html: string; dueAt?: number; files: CourseFile[] };

const DEMO_DOC: Doc = {
  name: 'Week 4 Assessment',
  html:
    '<p>Dear students,</p><p>The week 4 assessment covers chapters 7 to 9. Answer all questions and show your steps.</p>' +
    '<ul><li>Duration: 45 minutes</li><li>Bring your calculator</li></ul><p>Practice sheet: <a href="https://drive.google.com/file/d/demo">Chapter 9 problems</a></p>',
  files: [],
};

/** A Moodle page or an assignment's description, as noodle text. */
export default function ReadScreen() {
  const t = strings.course;
  const { courseId, cmid, kind, course } = useLocalSearchParams<{ courseId: string; cmid: string; kind: 'page' | 'assign'; course?: string }>();
  const { token, signOut } = useAuth();
  const [doc, setDoc] = useState<Doc | null | undefined>(DEMO ? DEMO_DOC : undefined);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());

  const load = useCallback(async () => {
    if (DEMO || !token) return;
    try {
      const found =
        kind === 'assign'
          ? await fetchAssignment(token, Number(courseId), Number(cmid))
          : await fetchPage(token, Number(courseId), Number(cmid)).then((p) => (p ? { ...p, files: [] } : null));
      setDoc(found);
      setFailed(false);
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) return signOut();
      setFailed(true);
    }
  }, [token, kind, courseId, cmid, signOut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches from Moodle; state only changes after the await
    load();
  }, [load]);

  const onRefresh = async () => {
    haptic.tap();
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const meta = !doc?.dueAt
    ? kind === 'assign'
      ? t.kinds.assign
      : t.kinds.page
    : doc.dueAt * 1000 > now
      ? t.due(describeDue(doc.dueAt, new Date(now), strings.due).line)
      : t.wasDue(new Date(doc.dueAt * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }));

  return (
    <SubScreen kicker={course} title={doc?.name ?? ''} meta={doc ? meta : undefined} refreshing={refreshing} onRefresh={onRefresh}>
      {doc === undefined && !failed ? (
        <View style={styles.skeleton}>
          <SkeletonBlock width="100%" height={18} />
          <SkeletonBlock width="92%" height={18} />
          <SkeletonBlock width="70%" height={18} />
        </View>
      ) : failed && !doc ? (
        <StateMessage scene="offline" title={t.loadError.title} body={t.loadError.body} actionLabel={t.loadError.retry} onAction={onRefresh} />
      ) : !doc ? (
        <StateMessage scene="folder" title={t.notFound.title} body={t.notFound.body} />
      ) : (
        <>
          <RichText html={doc.html} />
          {doc.files.length > 0 && (
            <View style={styles.files}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                {t.attachments.toUpperCase()}
              </AppText>
              {doc.files.map((f) => (
                <FileRow key={f.url} file={f} />
              ))}
            </View>
          )}
        </>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: space.sm },
  files: { gap: space.sm },
});
