import { useDeferredValue, useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ArrowLeft, ClipboardList, File, Folder, FileText, Link2, Megaphone, MessagesSquare, Search as SearchIcon, Shapes, X, type LucideIcon } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { ItemRow } from '../components/course/ItemRow';
import { IconButton } from '../components/IconButton';
import { StateMessage } from '../components/StateMessage';
import { strings } from '../data/en/strings';
import { useOpenItem } from '../hooks/useOpenItem';
import { openCourseFile } from '../files/files';
import { useAuth } from '../auth/AuthContext';
import { fileMeta, linkSource, type CourseItem } from '../moodle/course';
import { search, type SearchDoc } from '../search/search';
import { useSearchIndex } from '../search/useSearchIndex';
import { border, fonts, minTap, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';
import { useGutter } from '../hooks/useGutter';

const KIND_ICONS: Record<CourseItem['kind'], LucideIcon> = {
  file: File,
  folder: Folder,
  page: FileText,
  link: Link2,
  forum: MessagesSquare,
  assign: ClipboardList,
  label: FileText,
  other: Shapes,
};

/** Search every course at once, as you type. */
export default function SearchScreen() {
  const t = strings.search;
  const c = useColors();
  const g = useGutter();
  const back = useRtlIcon();
  const { token } = useAuth();
  const { openItem, openPost } = useOpenItem();
  const { docs, updating } = useSearchIndex();
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query); // typing stays smooth while results catch up
  const results = useMemo(() => search(docs, deferred), [docs, deferred]);
  const typed = query.trim().length > 0;

  const open = (d: SearchDoc) => {
    const target = d.target;
    if (target.type === 'post') return openPost(target.id, d.courseName);
    if (target.type === 'file') {
      haptic.tap();
      if (token) openCourseFile(token, target.file).catch(() => haptic.warning());
      return;
    }
    openItem(d.courseId, target.item, d.courseName);
  };

  const describe = (d: SearchDoc): { icon: LucideIcon; meta: string; openable: boolean } => {
    const k = strings.course.kinds;
    const where = [d.courseName, d.section].filter(Boolean);
    const target = d.target;
    if (target.type === 'post') return { icon: Megaphone, meta: [strings.material.kinds.announcement, ...where].join(' · '), openable: true };
    if (target.type === 'file') return { icon: File, meta: [fileMeta(target.file), t.inFolder(target.folder.name), d.courseName].join(' · '), openable: true };
    const item = target.item;
    const kind = item.kind === 'link' ? [k.link, linkSource(item.link)].filter(Boolean).join(' ') : item.kind === 'file' && item.files[0] ? fileMeta(item.files[0]) : item.kind === 'label' ? k.page : k[item.kind];
    return { icon: KIND_ICONS[item.kind], meta: [kind, ...where].join(' · '), openable: item.kind !== 'other' };
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top']}>
      <View style={[styles.bar, g(space.sm)]}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/courses'))} />
        </View>
        <View style={[styles.field, { backgroundColor: c.surface, borderColor: c.line }]}>
          <SearchIcon size={20} color={c.textMuted} strokeWidth={2.25} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            placeholder={t.placeholder}
            placeholderTextColor={c.textMuted}
            accessibilityLabel={t.field}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="never"
            style={[styles.input, { color: c.text }]}
          />
          {typed && <IconButton icon={X} label={t.clear} onPress={() => setQuery('')} />}
        </View>
      </View>

      <Animated.FlatList
        data={typed ? results : []}
        keyExtractor={(d) => d.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, g(space.lg)]}
        ListHeaderComponent={
          <View style={styles.head}>
            {typed && results.length > 0 && (
              <AppText variant="label" tone="muted" accessibilityLiveRegion="polite">
                {t.results(results.length).toUpperCase()}
              </AppText>
            )}
            {updating > 0 && (
              <AppText variant="small" tone="muted">
                {t.updating(updating)}
              </AppText>
            )}
          </View>
        }
        ListEmptyComponent={
          typed ? (
            <StateMessage scene="searching" title={t.none(query.trim())} body={t.noneBody} />
          ) : (
            <StateMessage scene="searching" title={t.hintTitle} body={t.hintBody} />
          )
        }
        renderItem={({ item: d }) => {
          const { icon, meta, openable } = describe(d);
          return (
            <Animated.View entering={FadeIn.duration(motion.fast)} style={styles.row}>
              <ItemRow icon={icon} title={d.title} meta={meta} onPress={openable ? () => open(d) : undefined} />
            </Animated.View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingTop: space.xs },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: minTap,
    paddingStart: space.md,
    borderWidth: border.card,
    borderRadius: radius.chip,
  },
  input: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, paddingVertical: space.sm, textAlign: 'auto' },
  content: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: 80, flexGrow: 1 },
  head: { gap: space.xxs, marginBottom: space.sm },
  row: { marginBottom: space.sm },
});
