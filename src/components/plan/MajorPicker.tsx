import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { ChevronDown, ChevronRight, ChevronUp, Search, X } from 'lucide-react-native';
import { strings } from '../../data/en/strings';
import { MAJORS } from '../../plan/majors';
import { findMajors } from '../../plan/picker';
import type { Faculty, MajorInfo } from '../../plan/types';
import { border, fonts, minTap, motion, radius, space, useColors } from '../../theme';
import { useRtlIcon } from '../../utils/rtl';
import { AppText } from '../AppText';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { NoodleGuy } from '../NoodleGuy';
import { PressableScale } from '../PressableScale';
import { useGutter } from '../../hooks/useGutter';

type Props = { onPick: (major: MajorInfo) => void };

/** Choose your major: open your faculty, or type a few letters. */
export function MajorPicker({ onPick }: Props) {
  const t = strings.plan.setup;
  const faculties = strings.plan.faculties;
  const c = useColors();
  const g = useGutter();
  const forward = useRtlIcon();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Faculty | null>(null);
  const typed = query.trim().length > 0;
  const found = findMajors(MAJORS, query, (f) => faculties[f]);

  return (
    <ScrollView contentContainerStyle={[styles.content, g(space.lg)]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <NoodleGuy mood="hello" size={96} />
      <View style={styles.head}>
        <AppText variant="title" accessibilityRole="header">
          {t.title}
        </AppText>
        <AppText variant="body" tone="muted">
          {t.body}
        </AppText>
      </View>

      <View style={[styles.field, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Search size={20} color={c.textMuted} strokeWidth={2.25} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.search}
          placeholderTextColor={c.textMuted}
          accessibilityLabel={t.search}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="never"
          style={[styles.input, { color: c.text }]}
        />
        {typed && <IconButton icon={X} label={t.clear} onPress={() => setQuery('')} />}
      </View>

      <View style={styles.faculties}>
        {found.map(({ faculty, majors }) => {
          const shown = typed || open === faculty; // a search shows its results right away
          const Chevron = shown ? ChevronUp : ChevronDown;
          return (
            <View key={faculty} style={styles.faculty}>
              {typed ? (
                <AppText variant="label" tone="muted" accessibilityRole="header">
                  {faculties[faculty]}
                </AppText>
              ) : (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityState={{ expanded: shown }}
                  accessibilityLabel={`${faculties[faculty]}. ${t.majors(majors.length)}`}
                  onPress={() => setOpen(shown ? null : faculty)}
                  pressedScale={0.98}
                  style={[styles.row, styles.big, { backgroundColor: c.surface, borderColor: c.line }]}
                >
                  <View style={styles.flex}>
                    <AppText variant="card">{faculties[faculty]}</AppText>
                    <AppText variant="body" tone="muted">
                      {t.majors(majors.length)}
                    </AppText>
                  </View>
                  <Chevron size={22} color={c.text} strokeWidth={2.25} />
                </PressableScale>
              )}
              {shown && (
                <Animated.View entering={FadeIn.duration(motion.base)} style={styles.majors}>
                  {majors.map((m) => (
                    <PressableScale
                      key={m.id}
                      accessibilityRole="button"
                      accessibilityLabel={`${m.name}. ${t.credits(m.credits)}`}
                      onPress={() => onPick(m)}
                      pressedScale={0.98}
                      style={[styles.row, { borderColor: c.skeleton }]}
                    >
                      <View style={styles.flex}>
                        <AppText variant="bodyStrong">{m.name}</AppText>
                        <AppText variant="small" tone="muted">
                          {t.credits(m.credits)}
                        </AppText>
                      </View>
                      <ChevronRight size={20} color={c.text} strokeWidth={2.25} style={forward} />
                    </PressableScale>
                  ))}
                </Animated.View>
              )}
            </View>
          );
        })}
      </View>

      <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
        {found.length ? t.missing : t.none(query.trim())}
      </AppText>
      <Button label={t.tell} variant="secondary" size="sm" onPress={() => router.push({ pathname: '/report', params: { topic: 'major', where: 'plan' } })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingTop: space.xs, paddingBottom: 80, gap: space.xl },
  head: { gap: space.xxs },
  field: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: minTap, paddingStart: space.md, borderWidth: border.card, borderRadius: radius.chip },
  input: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 16, paddingVertical: space.sm, textAlign: 'auto' },
  faculties: { gap: space.md },
  faculty: { gap: space.sm },
  majors: { gap: space.sm, paddingBottom: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: minTap + space.sm, paddingVertical: space.sm, paddingHorizontal: space.md, borderWidth: 2, borderRadius: radius.tile },
  big: { padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
});
