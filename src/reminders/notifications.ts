import { Linking, Platform } from 'react-native';
// The enums used below come through `export *` in expo-notifications, which this lint rule
// can't follow. TypeScript checks them, and they exist at runtime.
/* eslint-disable import/namespace */
import * as Notifications from 'expo-notifications';
import { strings } from '../data/en/strings';
import { planDoctorReminders } from '../doctors/doctors';
import { loadDoctors } from '../doctors/storage';
import { splitGrades, summarize, type MaterialItem, type SummaryWords } from '../material/inbox';
import { loadCachedDeadlines } from '../storage/deadlinesCache';
import { loadDone } from '../storage/done';
import { MAX_SCHEDULED, planReminders } from './plan';
import { loadPrefs } from './prefs';

// Local reminders only: scheduled on this phone, no server, no push.
const CHANNEL_ID = 'deadlines';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export type PermissionState = { granted: boolean; canAskAgain: boolean };

/** Show reminders as a banner even while noodle is open. Called once at startup. */
export function configureNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** Android 13+ shows the permission prompt only once a channel exists. */
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: strings.reminders.channelName,
    importance: Notifications.AndroidImportance.HIGH,
    lightColor: '#FFC43D',
  });
}

function toState(p: Notifications.NotificationPermissionsStatus): PermissionState {
  const iosStatus = p.ios?.status;
  const granted =
    p.granted ||
    iosStatus === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    iosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL;
  return { granted, canAskAgain: p.canAskAgain };
}

export async function getPermission(): Promise<PermissionState> {
  if (!supported) return { granted: false, canAskAgain: false };
  return toState(await Notifications.getPermissionsAsync());
}

/** Shows the system prompt if it can still be shown; otherwise returns the current state. */
export async function requestPermission(): Promise<PermissionState> {
  if (!supported) return { granted: false, canAskAgain: false };
  await ensureChannel();
  const current = toState(await Notifications.getPermissionsAsync());
  if (current.granted || !current.canAskAgain) return current;
  return toState(await Notifications.requestPermissionsAsync());
}

/** When the prompt can't be shown again, the phone's Settings is the only way back. */
export function openPhoneSettings() {
  Linking.openSettings().catch(() => {});
}

// One sync at a time: each one replaces every scheduled reminder, so overlapping runs could double up.
let queue: Promise<void> = Promise.resolve();

/**
 * Replace all scheduled reminders with a fresh plan from the saved deadlines, done list and settings.
 * Safe to call often: after each refresh, tick, undo or settings change.
 */
export function syncReminders(): Promise<void> {
  queue = queue.then(doSync, doSync);
  return queue;
}

async function doSync() {
  if (!supported) return;
  try {
    const [permission, prefs, deadlines, done, doctors] = await Promise.all([
      getPermission(),
      loadPrefs(),
      loadCachedDeadlines(),
      loadDone(),
      loadDoctors(),
    ]);
    await cancelPlannedReminders();
    if (!permission.granted) return;
    await ensureChannel();

    const now = Date.now();
    // Deadlines, plus what the student added from announcements. The phone only holds so many: soonest first.
    const plan = [
      ...planReminders(deadlines, done, prefs, now, strings.reminders.notification),
      ...planDoctorReminders(doctors, now, strings.doctors.notification),
    ]
      .sort((a, b) => a.fireAt - b.fireAt)
      .slice(0, MAX_SCHEDULED);
    for (const r of plan) {
      await Notifications.scheduleNotificationAsync({
        identifier: r.id,
        content: { title: r.title, body: r.body, data: r.data, sound: true },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.fireAt, channelId: CHANNEL_ID },
      });
    }
  } catch {
    // A failed sync leaves no stale reminders behind (they were cancelled first); the next sync retries.
  }
}

/** Cancel the planned reminders, but leave a pending test reminder alone. */
async function cancelPlannedReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier !== TEST_ID && n.identifier !== MATERIAL_ID && n.identifier !== GRADES_ID)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

const TEST_ID = 'noodle-test-reminder';
const TEST_DELAY_SECONDS = 5;

/**
 * Development only: a sample reminder in 5 seconds, so you can see how one looks
 * (banner, lock screen, sound). Uses your next real deadline when there is one.
 * Returns false if notifications aren't allowed.
 */
export async function sendTestReminder(): Promise<boolean> {
  if (!supported) return false;
  const permission = await requestPermission();
  if (!permission.granted) return false;

  const next = (await loadCachedDeadlines())
    .filter((d) => d.dueAt * 1000 > Date.now())
    .sort((a, b) => a.dueAt - b.dueAt)[0];
  const n = strings.reminders.notification;
  await Notifications.scheduleNotificationAsync({
    identifier: TEST_ID,
    content: {
      title: n.dueTonight,
      body: next ? n.body(next.title, next.courseName) : strings.reminders.test.sampleBody,
      data: { test: true },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: TEST_DELAY_SECONDS,
      channelId: CHANNEL_ID,
    },
  });
  return true;
}

const MATERIAL_ID = 'noodle-new-material';
const GRADES_ID = 'noodle-grades';

/**
 * Alerts for what a background check found. Grade posts get their own alert
 * ("Grades posted in General Physics"); everything else is one summary
 * ("New in General Physics"). Each replaces its previous alert instead of stacking up.
 */
export async function notifyNewMaterial(added: MaterialItem[]): Promise<void> {
  if (!supported || !added.length) return;
  const [permission, prefs] = await Promise.all([getPermission(), loadPrefs()]);
  if (!permission.granted) return;
  const { grades, rest } = splitGrades(added);
  const separateGrades = prefs.grades && grades.length > 0;
  const general = prefs.newMaterial ? (separateGrades ? rest : added) : [];
  await ensureChannel();
  if (separateGrades) await send(GRADES_ID, grades, strings.material.gradeNotification);
  if (general.length) await send(MATERIAL_ID, general, strings.material.notification);
}

async function send(identifier: string, items: MaterialItem[], words: SummaryWords) {
  const summary = summarize(items, words);
  if (!summary) return;
  const courseIds = [...new Set(items.map((i) => i.courseId))];
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { ...summary, data: { screen: 'new', courseId: courseIds.length === 1 ? courseIds[0] : null }, sound: true },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL_ID } : null, // now
  });
}

/** Tapping a "new material" alert opens that course (or all updates), also when it started the app. */
export function onMaterialAlertOpened(open: (courseId?: number) => void): () => void {
  if (!supported) return () => {};
  const handle = (r: Notifications.NotificationResponse | null) => {
    const data = r?.notification.request.content.data;
    if (data?.screen === 'new') open(typeof data.courseId === 'number' ? data.courseId : undefined);
  };
  Notifications.getLastNotificationResponseAsync().then(handle).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}

/** Part of "Log out and delete my data". */
export async function clearReminders(): Promise<void> {
  if (!supported) return;
  await queue.catch(() => {});
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await Notifications.dismissAllNotificationsAsync().catch(() => {}); // nothing left on the lock screen
}
