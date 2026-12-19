import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import { Trash2 } from 'lucide-react-native';
import { chatDay, type Chat } from '../ai/chats';
import { deleteChat, openChat, undoDeleteChat, useChats } from '../ai/chatStore';
import { AppText } from '../components/AppText';
import { IconButton } from '../components/IconButton';
import { PressableScale } from '../components/PressableScale';
import { SheetScreen } from '../components/SheetScreen';
import { UndoBar } from '../components/UndoBar';
import { strings } from '../data/en/strings';
import { border, motion, radius, space, useColors } from '../theme';
import { haptic } from '../utils/haptics';

const UNDO_MS = 5000;

/** Your earlier chats with noodle, newest first. Tap one to carry on, or delete it. */
export default function Chats() {
  const t = strings.chats;
  const c = useColors();
  const { chats, loaded } = useChats();
  const [now] = useState(() => Date.now());
  const [deleted, setDeleted] = useState<Chat | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const open = (id: string) => {
    haptic.tap();
    openChat(id);
    if (router.canGoBack()) router.back();
    else router.replace('/ask');
  };

  const remove = (id: string) => {
    haptic.tap();
    setDeleted(deleteChat(id) ?? null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDeleted(null), UNDO_MS);
  };

  const undo = () => {
    if (!deleted) return;
    haptic.tap();
    undoDeleteChat(deleted);
    setDeleted(null);
  };

  return (
    <View style={styles.screen}>
      <SheetScreen title={t.title} intro={loaded && !chats.length ? t.empty : t.intro}>
        {chats.length > 0 && (
          <View style={styles.list}>
            {chats.map((chat) => {
              const day = chatDay(chat.at, now, { ...strings.due, yesterday: t.yesterday });
              return (
                <Animated.View
                  key={chat.id}
                  exiting={FadeOut.duration(motion.fast)}
                  layout={LinearTransition.duration(motion.base)}
                  style={[styles.row, { backgroundColor: c.surface, borderColor: c.line }]}
                >
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel={`${chat.title}, ${day}`}
                    accessibilityHint={t.openHint}
                    onPress={() => open(chat.id)}
                    pressedScale={0.98}
                    style={styles.open}
                  >
                    <AppText variant="bodyStrong" numberOfLines={2}>
                      {chat.title}
                    </AppText>
                    <AppText variant="small" tone="muted">
                      {day}
                    </AppText>
                  </PressableScale>
                  <IconButton label={t.delete(chat.title)} onPress={() => remove(chat.id)}>
                    <Trash2 size={20} color={c.textMuted} strokeWidth={2.25} />
                  </IconButton>
                </Animated.View>
              );
            })}
          </View>
        )}
      </SheetScreen>
      {deleted && <UndoBar message={t.deleted} actionLabel={strings.home.undo} onAction={undo} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingEnd: space.xxs, borderWidth: border.card, borderRadius: radius.tile },
  open: { flex: 1, gap: 2, minHeight: 64, justifyContent: 'center', paddingVertical: space.sm, paddingStart: space.md, paddingEnd: space.xs },
});
