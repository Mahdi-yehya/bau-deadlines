import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../auth/AuthContext';
import { AppText } from '../../components/AppText';
import { FileRow } from '../../components/course/FileRow';
import { RichText } from '../../components/course/RichText';
import { SubScreen } from '../../components/course/SubScreen';
import { timeAgo } from '../../components/MaterialRow';
import { SkeletonBlock } from '../../components/Skeleton';
import { StateMessage } from '../../components/StateMessage';
import { DEMO } from '../../config';
import { strings } from '../../data/en/strings';
import { markMaterialRead } from '../../material/store';
import { MoodleError } from '../../moodle/api';
import { fetchPosts, type Post } from '../../moodle/courseFetch';
import { border, radius, space, useColors } from '../../theme';
import { haptic } from '../../utils/haptics';

const DEMO_POSTS: Post[] = [
  {
    id: 1,
    subject: 'Final Exam: Tuesday 22/12 at 8h30',
    author: 'Dr. Physics',
    postedAt: Date.now() - 3600_000,
    html: '<p>Dear students,</p><p>The final exam is on Tuesday 22/12 at 8h30 and covers chapters 1 to 9.</p><p>Bring your calculator and student ID.</p>',
    files: [],
  },
];

/** One announcement or forum discussion, with its replies, as noodle text. */
export default function PostScreen() {
  const t = strings.course;
  const c = useColors();
  const { id, course } = useLocalSearchParams<{ id: string; course?: string }>();
  const { token, signOut } = useAuth();
  const [posts, setPosts] = useState<Post[] | null>(DEMO ? DEMO_POSTS : null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());

  const load = useCallback(async () => {
    if (DEMO || !token) return;
    try {
      setPosts(await fetchPosts(token, Number(id)));
      setFailed(false);
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) return signOut();
      setFailed(true);
    }
  }, [token, id, signOut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches from Moodle; state only changes after the await
    load();
    markMaterialRead([`post:${id}`]); // opening an announcement counts as seeing it
  }, [load, id]);

  const onRefresh = async () => {
    haptic.tap();
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const first = posts?.[0];
  const byline = (p: Post) => [p.author, timeAgo(p.postedAt, now)].filter(Boolean).join(' · ');

  return (
    <SubScreen
      kicker={course}
      title={first?.subject ?? ''}
      meta={first ? byline(first) : undefined}
      refreshing={refreshing}
      onRefresh={onRefresh}
    >
      {posts === null && !failed ? (
        <View style={styles.gap}>
          <SkeletonBlock width="100%" height={18} />
          <SkeletonBlock width="85%" height={18} />
        </View>
      ) : posts === null ? (
        <StateMessage scene="offline" title={t.loadError.title} body={t.loadError.body} actionLabel={t.loadError.retry} onAction={onRefresh} />
      ) : !first ? (
        <StateMessage scene="folder" title={t.notFound.title} body={t.notFound.body} />
      ) : (
        <>
          <RichText html={first.html} />
          {first.files.length > 0 && (
            <View style={styles.gap}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                {t.attachments.toUpperCase()}
              </AppText>
              {first.files.map((f) => (
                <FileRow key={f.url} file={f} />
              ))}
            </View>
          )}
          {posts.length > 1 && (
            <View style={styles.gap}>
              <AppText variant="section" accessibilityRole="header">
                {t.replies(posts.length - 1)}
              </AppText>
              {posts.slice(1).map((p) => (
                <View key={p.id} style={[styles.reply, { backgroundColor: c.surface, borderColor: c.skeleton }]}>
                  <AppText variant="label" tone="muted">
                    {byline(p)}
                  </AppText>
                  <RichText html={p.html} />
                  {p.files.map((f) => (
                    <FileRow key={f.url} file={f} />
                  ))}
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: space.sm },
  reply: { gap: space.sm, padding: space.md, borderWidth: border.card, borderRadius: radius.tile },
});
