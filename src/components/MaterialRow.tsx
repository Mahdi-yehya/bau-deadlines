import { StyleSheet, View } from 'react-native';
import { ClipboardList, File, FileText, Folder, GraduationCap, Link2, ListChecks, Megaphone, Shapes, type LucideIcon } from 'lucide-react-native';
import { strings } from '../data/en/strings';
import { ANNOUNCEMENT, isGrade, type MaterialItem } from '../material/inbox';
import { brand, minTap, radius, space, useColors } from '../theme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

const ICONS: Record<string, LucideIcon> = {
  resource: File,
  url: Link2,
  page: FileText,
  folder: Folder,
  assign: ClipboardList,
  quiz: ListChecks,
  [ANNOUNCEMENT]: Megaphone,
};

export function timeAgo(at: number, now: number): string {
  const w = strings.material.ago;
  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) return w.justNow;
  if (minutes < 60) return w.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return w.hours(hours);
  const days = Math.floor(hours / 24);
  return days === 1 ? w.yesterday : w.days(days);
}

/** One new or updated activity. Tap to open it inside noodle. */
export function MaterialRow({ item, now, onOpen }: { item: MaterialItem; now: number; onOpen: (item: MaterialItem) => void }) {
  const t = strings.material;
  const c = useColors();
  const grade = isGrade(item);
  const Icon = grade ? GraduationCap : (ICONS[item.modname] ?? Shapes);
  const kindLabel = t.kinds[item.modname] ?? t.kinds.other;
  const isPost = item.modname === ANNOUNCEMENT;
  const badge = item.kind === 'new' ? t.newBadge : t.updatedBadge;
  // Announcements: "Announcement · Dr. Name · 2 h ago". Files and links: "Link · New 2 h ago".
  // Grade posts lead with "Grades": "Grades · Link · New 2 h ago".
  const meta = [
    grade ? t.gradeBadge : null,
    ...(isPost ? [kindLabel, item.author, timeAgo(item.at, now)] : [kindLabel, `${badge} ${timeAgo(item.at, now)}`]),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={`${item.name}. ${meta}${item.read ? '' : `. ${t.unread}`}`}
      accessibilityHint={t.opens}
      onPress={() => onOpen(item)}
      pressedScale={0.98}
      style={[styles.row, { backgroundColor: c.surface, borderColor: item.read ? c.skeleton : c.line }]}
    >
      <View style={[styles.icon, isPost && styles.iconTop, { backgroundColor: item.read ? c.skeleton : brand.noodle }]}>
        <Icon size={20} color={item.read ? c.text : brand.ink} strokeWidth={2.25} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {item.name}
        </AppText>
        {isPost && item.excerpt ? (
          <AppText variant="body" numberOfLines={2}>
            {item.excerpt}
          </AppText>
        ) : null}
        <AppText variant="small" tone="muted">
          {meta}
        </AppText>
      </View>
      {!item.read && <View style={[styles.dot, { backgroundColor: c.text }]} />}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: minTap + space.lg,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderWidth: 2,
    borderRadius: radius.tile,
  },
  iconTop: { alignSelf: 'flex-start' },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
