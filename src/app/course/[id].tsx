import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { ClipboardList, Folder, FileText, GraduationCap, Link2, MessagesSquare, Shapes, type LucideIcon } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { AppText } from '../../components/AppText';
import { CourseArt } from '../../components/CourseArt';
import { FileRow } from '../../components/course/FileRow';
import { ItemRow } from '../../components/course/ItemRow';
import { SubScreen } from '../../components/course/SubScreen';
import { MaterialRow } from '../../components/MaterialRow';
import { SkeletonBlock } from '../../components/Skeleton';
import { StateMessage } from '../../components/StateMessage';
import { DEMO } from '../../config';
import { courseCode, iconFor } from '../../courses/identity';
import { useCourseIcons } from '../../courses/store';
import { strings } from '../../data/en/strings';
import { demoCourse } from '../../dev/demoData';
import { useOpenItem } from '../../hooks/useOpenItem';
import { ANNOUNCEMENT, isGrade, type MaterialItem } from '../../material/inbox';
import { markMaterialRead, useMaterial } from '../../material/store';
import { MoodleError } from '../../moodle/api';
import { linkSource, type CourseContent, type CourseItem } from '../../moodle/course';
import { fetchCourseContent, loadCachedCourse } from '../../moodle/courseFetch';
import { motion, space, useColors } from '../../theme';
import { haptic } from '../../utils/haptics';

const ICONS: Record<CourseItem['kind'], LucideIcon> = {
  file: FileText,
  folder: Folder,
  page: FileText,
  link: Link2,
  forum: MessagesSquare,
  assign: ClipboardList,
  label: FileText,
  other: Shapes,
};

/** One course, inside noodle: what's new first, then every section with everything in it. */
export default function CourseScreen() {
  const t = strings.course;
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const courseId = Number(id);
  const { token, signOut } = useAuth();
  const m = useMaterial();
  const { openItem, openById, openPost } = useOpenItem();
  const courseName = m.courses.find((x) => x.id === courseId)?.name ?? '';
  const picks = useCourseIcons();
  const banner = <CourseArt courseId={courseId} icon={iconFor({ id: courseId, name: courseName }, picks)} height={120} badge={68} style={styles.banner} />;

  const [content, setContent] = useState<CourseContent | null>(DEMO ? demoCourse(courseId) : null);
  const [loading, setLoading] = useState(!DEMO);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [now] = useState(() => Date.now());

  const load = useCallback(async () => {
    if (DEMO || !token) return;
    try {
      setContent(await fetchCourseContent(token, courseId));
      setFailed(false);
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) return signOut();
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [token, courseId, signOut]);

  useEffect(() => {
    if (DEMO) return;
    let alive = true;
    // The saved copy shows at once (and offline); the fresh one replaces it when it arrives.
    loadCachedCourse(courseId).then((cached) => {
      if (!alive) return;
      if (cached) {
        setContent((cur) => cur ?? cached);
        setLoading(false);
      }
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches from Moodle; state only changes after the await
    load();
    return () => {
      alive = false;
    };
  }, [courseId, load]);

  const onRefresh = async () => {
    haptic.tap();
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // What's new in this course. Leaving the course counts as "seen", like the updates list did.
  const fresh = useMemo(() => m.items.filter((i) => i.courseId === courseId && !i.read), [m.items, courseId]);
  const newCmids = useMemo(() => new Set(fresh.map((i) => i.cmid)), [fresh]);
  const shownRef = useRef<string[]>([]);
  useEffect(() => {
    shownRef.current = fresh.map((i) => i.key);
  }, [fresh]);
  useEffect(() => () => void markMaterialRead(shownRef.current), []);

  const openFresh = (item: MaterialItem) => {
    markMaterialRead([item.key]);
    if (item.modname === ANNOUNCEMENT) return openPost(Number(item.key.replace('post:', '')), courseName);
    openById(courseId, item.cmid, courseName);
  };

  const metaFor = (item: CourseItem): string | undefined => {
    const kind = kindMeta(item);
    return isGrade(item) ? [strings.material.gradeBadge, kind].filter(Boolean).join(' · ') : kind;
  };
  const kindMeta = (item: CourseItem): string | undefined => {
    switch (item.kind) {
      case 'link':
        return [t.kinds.link, linkSource(item.link)].filter(Boolean).join(' · ');
      case 'folder':
        return t.files(item.files.length);
      case 'forum':
        return item.name.toLowerCase().includes('announcement') ? t.kinds.announcements : t.kinds.forum;
      case 'page':
        return t.kinds.page;
      case 'assign':
        return t.kinds.assign;
      case 'other':
        return t.kinds.other;
      default:
        return undefined;
    }
  };

  let index = 0;
  const enter = () => FadeInDown.delay(Math.min(index++, 10) * motion.stagger).duration(motion.enter);

  return (
    <SubScreen title={courseName} kicker={courseCode(courseName) ?? undefined} banner={banner} refreshing={refreshing} onRefresh={onRefresh}>
      {loading && !content ? (
        <View style={styles.sections} accessible accessibilityLabel={courseName}>
          {[0, 1].map((i) => (
            <View key={i} style={styles.section}>
              <SkeletonBlock width={180} height={18} />
              <SkeletonBlock width="100%" height={68} rounded={16} />
              <SkeletonBlock width="100%" height={68} rounded={16} />
              <SkeletonBlock width="100%" height={68} rounded={16} />
            </View>
          ))}
        </View>
      ) : !content ? (
        <StateMessage scene="offline" title={t.loadError.title} body={t.loadError.body} actionLabel={t.loadError.retry} onAction={onRefresh} report="course" />
      ) : (
        <Animated.View entering={FadeIn.duration(motion.base)} style={styles.sections}>
          {failed && (
            <AppText variant="small" tone="muted">
              {t.offline}
            </AppText>
          )}

          {fresh.length > 0 && (
            <View style={styles.section}>
              <AppText variant="section" accessibilityRole="header">
                {t.newHere}
              </AppText>
              {fresh.map((item) => (
                <Animated.View key={item.key} entering={enter()}>
                  <MaterialRow item={item} now={now} onOpen={openFresh} />
                </Animated.View>
              ))}
            </View>
          )}

          {content.sections.length === 0 && <StateMessage scene="folder" title={t.empty.title} body={t.empty.body} />}

          {content.sections.map((s) => (
            <View key={s.id} style={styles.section}>
              <AppText variant="section" accessibilityRole="header">
                {s.name || t.general}
              </AppText>
              {s.summary ? (
                <AppText variant="body" tone="muted">
                  {s.summary}
                </AppText>
              ) : null}
              {s.items.map((item) => (
                <Animated.View key={item.cmid} entering={enter()}>
                  {item.kind === 'label' ? (
                    <View style={[styles.note, { borderColor: c.skeleton }]}>
                      <AppText variant="body">{item.description}</AppText>
                    </View>
                  ) : item.kind === 'file' && item.files[0] ? (
                    <FileRow file={item.files[0]} title={item.name} isNew={newCmids.has(item.cmid)} />
                  ) : (
                    <ItemRow
                      icon={isGrade(item) ? GraduationCap : ICONS[item.kind]}
                      title={item.name}
                      meta={metaFor(item)}
                      isNew={newCmids.has(item.cmid)}
                      accessibilityHint={item.kind === 'link' ? t.opensLink(linkSource(item.link)) : undefined}
                      onPress={item.kind === 'other' ? undefined : () => openItem(courseId, item, courseName)}
                    />
                  )}
                </Animated.View>
              ))}
            </View>
          ))}
        </Animated.View>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: 20, marginBottom: space.sm },
  sections: { gap: space.xxl },
  section: { gap: space.sm },
  note: { borderStartWidth: 4, paddingStart: space.md, paddingVertical: space.xs },
});
