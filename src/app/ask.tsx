import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowLeft, ArrowUp, RotateCcw, SquarePen } from 'lucide-react-native';
import { askNoodle, AskFailed, type AskError, type ChatMessage } from '../ai/client';
import { useAskContext } from '../ai/useAskContext';
import { useAuth } from '../auth/AuthContext';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { AskTitle } from '../components/AskTitle';
import { NoodleGuy } from '../components/NoodleGuy';
import { PressableScale } from '../components/PressableScale';
import { TypedText } from '../components/TypedText';
import { strings } from '../data/en/strings';
import { border, brand, fonts, minTap, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';
import { useRtlIcon } from '../utils/rtl';

// Cleared with everything else on logout. The number goes up when the notice says something new is sent.
const CONSENT_KEY = 'noodle.askConsent.2';
const HISTORY_SENT = 15; // the server takes at most 16 messages

/**
 * Ask noodle: questions about your deadlines, exams and course updates, answered by Claude
 * through noodle's server. The conversation lives only on this screen; nothing is saved.
 */
export default function AskScreen() {
  const t = strings.ask;
  const c = useColors();
  const back = useRtlIcon();
  const { token } = useAuth();
  const context = useAskContext();
  const [consent, setConsent] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<AskError | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    AsyncStorage.getItem(CONSENT_KEY).then((v) => setConsent(v === '1'));
  }, []);

  const agree = () => {
    haptic.tap();
    setConsent(true);
    AsyncStorage.setItem(CONSENT_KEY, '1').catch(() => {});
  };

  const send = async (history: ChatMessage[]) => {
    if (!token || waiting || context === null) return;
    setError(null);
    setWaiting(true);
    // Send the latest turns, starting with a question.
    let recent = history.slice(-HISTORY_SENT);
    if (recent[0]?.role === 'assistant') recent = recent.slice(1);
    try {
      const answer = await askNoodle(token, context, recent);
      haptic.success();
      setMessages([...history, { role: 'assistant', content: answer }]);
    } catch (e) {
      haptic.warning();
      setError(e instanceof AskFailed ? e.reason : 'unavailable');
    } finally {
      setWaiting(false);
    }
  };

  const ask = (text: string) => {
    const question = text.trim();
    if (!question || waiting || context === null) return;
    haptic.tap();
    const history: ChatMessage[] = [...messages, { role: 'user', content: question.slice(0, 2000) }];
    setMessages(history);
    setDraft('');
    send(history);
  };

  // A failed question stays on screen; "Try again" sends it once more.
  const retry = () => send(messages);

  const newChat = () => {
    haptic.tap();
    setMessages([]);
    setError(null);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={styles.bar}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
        <View style={styles.title}>
          <AskTitle />
        </View>
        {messages.length > 0 && <IconButton icon={SquarePen} label={t.newChat} onPress={newChat} />}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        >
          {consent !== null && messages.length === 0 && (
            <View style={styles.hello}>
              <NoodleGuy mood="hello" size={84} />
              <AppText variant="lead" style={styles.helloText}>
                {t.hello}
              </AppText>
            </View>
          )}

          {consent === false && (
            <Animated.View entering={FadeIn.duration(motion.base)} style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }]}>
              <AppText variant="card">{t.consentTitle}</AppText>
              <AppText variant="body">{t.consentBody}</AppText>
              <Button label={t.consentOk} onPress={agree} fullWidth />
            </Animated.View>
          )}

          {consent && messages.length === 0 && (
            <Animated.View entering={FadeIn.duration(motion.base)} style={styles.empty}>
              <AppText variant="body" tone="muted">{t.intro}</AppText>
              <View style={styles.suggestions}>
                {t.suggestions.map((s, i) => (
                  <Animated.View key={s} entering={FadeInDown.delay(i * motion.stagger).duration(motion.enter)}>
                    <PressableScale
                      accessibilityRole="button"
                      onPress={() => ask(s)}
                      pressedScale={0.97}
                      style={[styles.suggestion, { borderColor: c.line, backgroundColor: c.surface }]}
                    >
                      <AppText variant="bodyStrong">{s}</AppText>
                    </PressableScale>
                  </Animated.View>
                ))}
              </View>
            </Animated.View>
          )}

          {messages.map((m, i) =>
            m.role === 'user' ? (
              <Animated.View key={i} entering={FadeInDown.duration(motion.enter)} style={[styles.mine, { backgroundColor: brand.noodle }]}>
                <AppText variant="body" tone="onBrand" selectable accessibilityLabel={`${t.you}: ${m.content}`}>
                  {m.content}
                </AppText>
              </Animated.View>
            ) : (
              <View key={i} style={styles.answer}>
                <NoodleGuy mood="hello" size={42} />
                <View style={styles.answerText}>
                  <TypedText text={m.content} color={c.text} cursorColor={c.text} selectable />
                </View>
              </View>
            ),
          )}

          {waiting && (
            <Animated.View entering={FadeIn.duration(motion.fast)} style={styles.answer} accessible accessibilityLabel={t.thinkingA11y} accessibilityLiveRegion="polite">
              <NoodleGuy mood="thinking" size={42} />
              <AppText variant="bodyStrong" style={styles.answerText}>
                {t.thinking}
              </AppText>
            </Animated.View>
          )}

          {error && (
            <Animated.View entering={FadeIn.duration(motion.base)} style={styles.error} accessibilityLiveRegion="polite">
              <AppText variant="body" tone="muted">
                {t.errors[error]}
              </AppText>
              {messages[messages.length - 1]?.role === 'user' && error !== 'not_configured' && error !== 'signed_out' && (
                <Button label={t.retry} icon={RotateCcw} variant="secondary" size="sm" onPress={retry} />
              )}
            </Animated.View>
          )}
        </ScrollView>

        {consent && (
          <View style={styles.composer}>
            <View style={[styles.field, { backgroundColor: c.surface, borderColor: c.line }]}>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder={t.placeholder}
                placeholderTextColor={c.textMuted}
                accessibilityLabel={t.placeholder}
                multiline
                maxLength={2000}
                style={[styles.input, { color: c.text }]}
              />
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={t.send}
                accessibilityState={{ disabled: !draft.trim() || waiting }}
                disabled={!draft.trim() || waiting}
                onPress={() => ask(draft)}
                pressedScale={0.9}
                style={[styles.send, { backgroundColor: c.accent, opacity: !draft.trim() || waiting ? 0.4 : 1 }]}
              >
                <ArrowUp size={22} color={brand.paper} strokeWidth={2.75} />
              </PressableScale>
            </View>
            <AppText variant="small" tone="muted" style={styles.disclaimer}>
              {t.disclaimer}
            </AppText>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingTop: space.xs },
  title: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg, gap: space.sm, flexGrow: 1 },
  card: { gap: space.sm, padding: space.lg, borderWidth: border.card, borderRadius: radius.card },
  empty: { gap: space.md },
  suggestions: { gap: space.xs },
  suggestion: { minHeight: minTap, justifyContent: 'center', paddingHorizontal: space.md, paddingVertical: space.sm, borderWidth: border.card, borderRadius: radius.tile },
  mine: { alignSelf: 'flex-end', maxWidth: '88%', paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.tile },
  answer: { flexDirection: 'row', gap: space.sm, paddingVertical: space.sm },
  answerText: { flex: 1, paddingTop: space.sm },
  hello: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  helloText: { flex: 1 },
  error: { gap: space.xs, alignItems: 'flex-start', paddingVertical: space.xs },
  composer: { paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.xs, gap: space.xxs },
  field: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.xs,
    paddingStart: space.md,
    paddingEnd: space.xxs,
    paddingVertical: space.xxs,
    borderWidth: border.card,
    borderRadius: radius.tile + 8,
  },
  input: { flex: 1, maxHeight: 120, minHeight: 40, fontFamily: fonts.body, fontSize: 16, paddingVertical: space.xs, textAlign: 'auto' },
  send: { width: minTap - 4, height: minTap - 4, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { textAlign: 'center' },
});
