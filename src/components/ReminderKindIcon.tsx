import { CalendarClock, Hourglass, MoonStar } from 'lucide-react-native';
import type { ReminderKind } from '../reminders/plan';
import { useColors } from '../theme';

const ICONS = { dayBefore: CalendarClock, dueDay: MoonStar, threeHours: Hourglass } as const;

/** One icon per reminder time, used in the intro and in Account. */
export function ReminderKindIcon({ kind }: { kind: ReminderKind }) {
  const c = useColors();
  const Icon = ICONS[kind];
  return <Icon size={22} color={c.text} strokeWidth={2} />;
}
