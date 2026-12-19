import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Megaphone, MessagesSquare } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { ItemRow } from '../components/course/ItemRow';
import { SubScreen } from '../components/course/SubScreen';
import { timeAgo } from '../components/MaterialRow';
import { SkeletonBlock } from '../components/Skeleton';
import { StateMessage } from '../components/StateMessage';
import { DEMO } from '../config';
import { strings } from '../data/en/strings';
import { useOpenItem } from '../hooks/useOpenItem';
import { MoodleError } from '../moodle/api';
import { fetchDiscussions, type Discussion } from '../moodle/courseFetch';
import { motion, space } from '../theme';
import { haptic } from '../utils/haptics';

const DEMO_DISCUSSIONS: Discussion[] = [
  { id: 901, title: 'Final Exam: Tuesday 22/12 at 8h30', author: 'Dr. Physics', postedAt: Date.now() - 3600_000, replies: 0 },
  { id: 903, title: 'Makeup Midterm Exam 2', author: 'Dr. Physics', postedAt: Date.now() - 6 * 86400_000, replies: 2 },
];

/** A forum's posts, newest first. Announcements forums are where doctors post. */
export default function ForumScreen() {
  const t = strings.course;
  const { forumId, name, course } = useLocalSearchParams<{ forumId: string; name: string; course?: string }>();
  const { token, signOut } = useAuth();
  const { openPost } = useOpenItem();
  const [list, setList] = useState<Discussion[] | null>(DEMO ? DEMO_DISCUSSIONS : null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());
  const isNews = (name ?? '').toLowerCase().includes('announcement');

  const load = useCallback(async () => {
    if (DEMO || !token) return;
    try {
      setList(await fetchDiscussions(token, Number(forumId)));
      setFailed(false);
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) return signOut();
      setFailed(true);
    }
  }, [token, forumId, signOut]);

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

  return (
    <SubScreen kicker={course} title={name ?? ''} refreshing={refreshing} onRefresh={onRefresh}>
      {list === null && !failed ? (
        <View style={styles.list}>
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} width="100%" height={68} rounded={16} />
          ))}
        </View>
      ) : list === null ? (
        <StateMessage scene="offline" title={t.loadError.title} body={t.loadError.body} actionLabel={t.loadError.retry} onAction={onRefresh} />
      ) : list.length === 0 ? (
        <StateMessage scene="reading" title={t.noPosts.title} body={t.noPosts.body} />
      ) : (
        <View style={styles.list}>
          {list.map((d, i) => (
            <Animated.View key={d.id} entering={FadeInDown.delay(Math.min(i, 8) * motion.stagger).duration(motion.enter)}>
              <ItemRow
                icon={isNews ? Megaphone : MessagesSquare}
                title={d.title}
                meta={[d.author, timeAgo(d.postedAt, now), d.replies ? t.replies(d.replies) : null].filter(Boolean).join(' · ')}
                onPress={() => openPost(d.id, course)}
              />
            </Animated.View>
          ))}
        </View>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({ list: { gap: space.sm } });
