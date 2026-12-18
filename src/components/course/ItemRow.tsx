import { StyleSheet, View } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { brand, minTap, radius, space, useColors } from '../../theme';
import { useRtlIcon } from '../../utils/rtl';
import { AppText } from '../AppText';
import { PressableScale } from '../PressableScale';

type Props = {
  icon: LucideIcon;
  title: string;
  meta?: string;
  /** Not opened yet: yellow icon tile and a dot, like the updates list. */
  isNew?: boolean;
  /** Shows the meta line in the muted colour but bold (e.g. "Downloading…"). */
  metaStrong?: boolean;
  accessibilityHint?: string;
  /** No onPress: shown, but can't be opened (things noodle can't display). */
  onPress?: () => void;
};

/** One thing inside a course: a file, link, page, forum or assignment. */
export function ItemRow({ icon: Icon, title, meta, isNew, metaStrong, accessibilityHint, onPress }: Props) {
  const c = useColors();
  const chevron = useRtlIcon();
  const body = (
    <>
      <View style={[styles.icon, { backgroundColor: isNew ? brand.noodle : c.skeleton }]}>
        <Icon size={20} color={isNew ? brand.ink : c.text} strokeWidth={2.25} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyStrong" numberOfLines={3}>
          {title}
        </AppText>
        {meta ? (
          <AppText variant={metaStrong ? 'label' : 'small'} tone="muted">
            {meta}
          </AppText>
        ) : null}
      </View>
      {isNew ? <View style={[styles.dot, { backgroundColor: c.text }]} /> : null}
      {onPress ? (
        <View style={chevron}>
          <ChevronRight size={20} color={c.textMuted} />
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={[title, meta].filter(Boolean).join('. ')} style={[styles.row, { borderColor: c.skeleton }]}>
        {body}
      </View>
    );
  }
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={[title, meta].filter(Boolean).join('. ')}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      pressedScale={0.98}
      style={[styles.row, { backgroundColor: c.surface, borderColor: isNew ? c.line : c.skeleton }]}
    >
      {body}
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
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
