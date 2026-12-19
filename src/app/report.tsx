import { useState } from 'react';
import { Share, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { CourseChip } from '../components/CourseChip';
import { SheetScreen } from '../components/SheetScreen';
import { strings } from '../data/en/strings';
import { appVersion, phoneVersion } from '../report/about';
import { buildReport } from '../report/report';
import { border, fonts, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';

type Topic = keyof typeof strings.report.topics;
type Where = keyof typeof strings.report.places;

const has = <T extends object>(o: T, k: string | undefined): k is Extract<keyof T, string> => !!k && k in o;

/**
 * Report a problem: pick what it's about, describe it, then send it with the phone's own share
 * sheet. noodle sends nothing by itself, and the exact message is shown before it goes.
 */
export default function Report() {
  const t = strings.report;
  const c = useColors();
  const params = useLocalSearchParams<{ topic?: string; where?: string }>();
  const [topic, setTopic] = useState<Topic>(has(t.topics, params.topic) ? params.topic : 'wrong');
  const [where, setWhere] = useState<Where | null>(has(t.places, params.where) ? params.where : null);
  const [text, setText] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const ready = text.trim().length > 0;
  const message = buildReport(
    { topic: t.topics[topic], where: where ? t.places[where] : undefined, text: ready ? text : t.yourWords, app: appVersion, phone: phoneVersion() },
    t.words,
  );

  const send = async () => {
    haptic.tap();
    try {
      const { action } = await Share.share({ message });
      if (action === Share.sharedAction) setResult(t.sent);
    } catch {
      setResult(t.failed);
    }
  };

  return (
    <SheetScreen title={t.title} intro={t.intro}>
      <View style={styles.group}>
        <AppText variant="bodyStrong">{t.topic}</AppText>
        <View style={styles.chips}>
          {(Object.keys(t.topics) as Topic[]).map((k) => (
            <CourseChip key={k} label={t.topics[k]} selected={topic === k} onPress={() => setTopic(k)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="bodyStrong">{t.where}</AppText>
        <View style={styles.chips}>
          {(Object.keys(t.places) as Where[]).map((k) => (
            <CourseChip key={k} label={t.places[k]} selected={where === k} onPress={() => setWhere(where === k ? null : k)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="bodyStrong">{t.what}</AppText>
        <TextInput
          value={text}
          onChangeText={(v) => {
            setText(v);
            setResult(null);
          }}
          placeholder={topic === 'major' ? t.placeholderMajor : t.placeholder}
          placeholderTextColor={c.textMuted}
          accessibilityLabel={t.what}
          multiline
          maxLength={1500}
          textAlignVertical="top"
          style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.line }]}
        />
      </View>

      <View style={styles.group}>
        <AppText variant="bodyStrong">{t.preview}</AppText>
        <View style={[styles.preview, { borderColor: c.brand }]}>
          <AppText variant="small" selectable>
            {message}
          </AppText>
        </View>
        <AppText variant="small" tone="muted">
          {t.never}
        </AppText>
      </View>

      <View style={styles.group}>
        <Button label={t.send} icon={Share2} onPress={send} disabled={!ready} fullWidth />
        <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
          {result ?? (ready ? t.sendTo : t.writeFirst)}
        </AppText>
      </View>
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  input: { minHeight: 128, padding: space.md, borderWidth: border.card, borderRadius: radius.tile, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, textAlign: 'auto' },
  preview: { borderStartWidth: 4, paddingStart: space.md, paddingVertical: space.xs },
});
