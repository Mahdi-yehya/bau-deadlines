import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { AppText } from './AppText';
import type { TypeVariant } from '../theme';

const TICK_MS = 40;
const MAX_TICKS = 100; // long answers write faster, so nothing takes more than 4 seconds

type Props = {
  text: string;
  color: string;
  variant?: TypeVariant;
  cursorColor: string;
  /** False holds the text back until the data it talks about is ready. */
  ready?: boolean;
  /** Keeps room for the whole text from the start, so nothing below it moves. */
  reserve?: boolean;
  /** Leaves the cursor at the end once it's written. */
  keepCursor?: boolean;
  selectable?: boolean;
  /** Already read before: shows it all at once. */
  instant?: boolean;
};

/**
 * Text that writes itself word by word, once. If the text changes later it just updates.
 * With Reduce Motion on, it's all there at once. Screen readers always get the full text.
 */
export function TypedText({ text, color, variant = 'body', cursorColor, ready = true, reserve, keepCursor, selectable, instant }: Props) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(instant ? Infinity : 0); // words written so far; Infinity once finished
  const words = text.match(/\s*\S+/g) ?? [];
  const total = words.length;
  const done = reduceMotion || shown >= total;
  const finished = reduceMotion || shown === Infinity;

  useEffect(() => {
    if (!ready || finished) return;
    const step = Math.max(1, Math.ceil(total / MAX_TICKS));
    const id = setInterval(() => setShown((n) => (n + step >= total ? Infinity : n + step)), TICK_MS);
    return () => clearInterval(id);
  }, [ready, finished, total]);

  const visible = !ready ? '' : done ? text : words.slice(0, shown).join('');
  return (
    <AppText variant={variant} selectable={selectable} accessibilityLabel={text} style={{ color }}>
      {visible}
      {(!done || keepCursor) && <AppText variant={variant} style={{ color: cursorColor }}>{'\u00A0▍'}</AppText>}
      {reserve && visible !== text && (
        <AppText variant={variant} style={{ color: 'transparent' }}>
          {text.slice(visible.length)}
        </AppText>
      )}
    </AppText>
  );
}
