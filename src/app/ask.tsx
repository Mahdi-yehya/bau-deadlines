import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ArrowLeft, ArrowUp, History, RotateCcw, SquarePen } from 'lucide-react-native';
import { askInChat, retryChat, startNewChat, useChats } from '../ai/chatStore';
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
import { useGutter } from '../hooks/useGutter';

// Cleared with everything else on logout. The number goes up when the notice says something new is sent.
const CONSENT_KEY = 'noodle.askConsent.2';

/**
 * Ask noodle: questions about your deadlines, exams and course updates, answered by Claude
 * through noodle's server. Chats are kept on the phone (ai/chatStore); the server saves none.
 */
export default function AskScreen() {
  const t = strings.ask;
  const c = useColors();
  const g = useGutter();
  const back = useRtlIcon();
  const { token, demo } = useAuth();
  const context = useAskContext();
  const [consent, setConsent] = useState<boolean | null>(null);
  const { chats, loaded, openId, seen, waiting: waitingIds, errors } = useChats();
  const messages = chats.find((chat) => chat.id === openId)?.messages ?? [];
  const waiting = openId !== null && waitingIds.includes(openId);
  const error = openId !== null ? errors[openId] : undefined;
  // Failed just now, or left without an answer when the app was closed.
  const unanswered = !waiting && messages[messages.length - 1]?.role === 'user';
  const ready = loaded && context !== null;
  const [draft, setDraft] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    AsyncStorage.getItem(CONSENT_KEY).then((v) => setConsent(v === '1'));
  }, []);

  // Coming back starts fresh; the chat you left is under Recent chats.
  useEffect(() => startNewChat, []);

  // Feel when an answer lands or a question fails.
  const wasWaiting = useRef<string | null>(null);
  useEffect(() => {
    if (wasWaiting.current !== null && wasWaiting.current === openId && !waiting) {
      if (error) haptic.warning();
      else haptic.success();
    }
    wasWaiting.current = waiting ? openId : null;
  }, [waiting, openId, error]);

  const agree = () => {
    haptic.tap();
    setConsent(true);
    AsyncStorage.setItem(CONSENT_KEY, '1').catch(() => {});
  };

  const ask = (text: string) => {
    if (!text.trim() || waiting || !ready || !token) return;
    haptic.tap();
    setDraft('');
    askInChat(text, token, context);
  };

  const retry = () => {
    if (token && context !== null) retryChat(token, context);
  };

  const newChat = () => {
    haptic.tap();
    startNewChat();
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={[styles.bar, g(space.sm)]}>
        <View style={back}>
          <IconButton icon={ArrowLeft} label={strings.course.back} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        </View>
        <View style={styles.title}>
          <AskTitle />
        </View>
        {chats.length > 0 && <IconButton icon={History} label={t.recent} onPress={() => router.push('/chats')} />}
        {messages.length > 0 && <IconButton icon={SquarePen} label={t.newChat} onPress={newChat} />}
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={[styles.content, g(space.lg)]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        >
          {consent !== null && messages.length === 0 && (
            <View style={styles.hello}>
              <NoodleGuy mood="hello" size={84} />
              <AppText variant="lead" style={styles.helloText}>
                {demo ? strings.demo.hello : t.hello}
              </AppText>
            </View>
          )}

          {consent === false && (
            <Animated.View entering={FadeIn.duration(motion.base)} style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }]}>
              <AppText variant="card">{t.consentTitle}</AppText>
              <AppText variant="body">{demo ? strings.demo.consentBody : t.consentBody}</AppText>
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
              <Animated.View key={`${openId}-${i}`} entering={i < seen ? undefined : FadeInDown.duration(motion.enter)} style={[styles.mine, { backgroundColor: brand.noodle }]}>
                <AppText variant="body" tone="onBrand" selectable accessibilityLabel={`${t.you}: ${m.content}`}>
                  {m.content}
                </AppText>
              </Animated.View>
            ) : (
              <View key={`${openId}-${i}`} style={styles.answer}>
                <NoodleGuy mood="hello" size={42} />
                <View style={styles.answerText}>
                  <TypedText text={m.content} color={c.text} cursorColor={c.text} selectable instant={i < seen} />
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

          {unanswered && (
            <Animated.View entering={FadeIn.duration(motion.base)} style={styles.error} accessibilityLiveRegion="polite">
              <AppText variant="body" tone="muted">
                {error ? t.errors[error] : t.unanswered}
              </AppText>
              {error !== 'not_configured' && error !== 'signed_out' && (
                <Button label={t.retry} icon={RotateCcw} variant="secondary" size="sm" onPress={retry} />
              )}
            </Animated.View>
          )}
        </ScrollView>

        {consent && (
          <View style={[styles.composer, g(space.md)]}>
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
                accessibilityState={{ disabled: !draft.trim() || waiting || !ready }}
                disabled={!draft.trim() || waiting || !ready}
                onPress={() => ask(draft)}
                pressedScale={0.9}
                style={[styles.send, { backgroundColor: c.accent, opacity: !draft.trim() || waiting || !ready ? 0.4 : 1 }]}
              >
                <ArrowUp size={22} color={brand.paper} strokeWidth={2.75} />
              </PressableScale>
            </View>
            <AppText variant="small" tone="muted" style={styles.disclaimer}>
              {demo ? strings.demo.disclaimer : t.disclaimer}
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
