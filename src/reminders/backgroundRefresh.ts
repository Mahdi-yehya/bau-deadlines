import { Platform } from 'react-native';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { loadToken } from '../auth/storage';
import { getSiteInfo, MoodleError } from '../moodle/api';
import { fetchDeadlines } from '../moodle/deadlines';
import { saveCachedDeadlines } from '../storage/deadlinesCache';
import { readingDone } from '../doctors/store';
import { checkMaterial } from '../material/store';
import { clearReminders, notifyNewMaterial, syncReminders } from './notifications';

// Every few hours (when the phone allows it), fetch deadlines and reschedule reminders,
// so a new assignment gets reminders even if noodle isn't opened. Also checks for new material.
const TASK_NAME = 'noodle-refresh-deadlines';
const EVERY_MINUTES = 180; // a request: iOS and Android decide the real timing
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

// Must be defined when the JS bundle loads (imported from the root layout), not inside a component.
if (supported) {
  TaskManager.defineTask(TASK_NAME, async () => {
    try {
      const token = await loadToken();
      if (!token) return BackgroundTask.BackgroundTaskResult.Success;
      const info = await getSiteInfo(token);
      await saveCachedDeadlines(await fetchDeadlines(token, info.userid));
      await syncReminders();
      // New material: one summary alert for whatever appeared since the last check.
      await notifyNewMaterial(await checkMaterial(token, info.userid));
      await readingDone(); // announcements the AI is reading, if that's switched on
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch (e) {
      // Token reset in Moodle: stop reminding. The app asks to log in again next time it opens.
      if (e instanceof MoodleError && e.isAuthError) await clearReminders();
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}

export async function startBackgroundRefresh(): Promise<void> {
  if (!supported) return;
  try {
    if ((await BackgroundTask.getStatusAsync()) !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (await TaskManager.isTaskRegisteredAsync(TASK_NAME)) return;
    await BackgroundTask.registerTaskAsync(TASK_NAME, { minimumInterval: EVERY_MINUTES });
  } catch {
    // Not available (e.g. Background App Refresh is off): reminders still update when the app opens.
  }
}

/** Part of "Log out and delete my data". */
export async function stopBackgroundRefresh(): Promise<void> {
  if (!supported) return;
  try {
    if (await TaskManager.isTaskRegisteredAsync(TASK_NAME)) await BackgroundTask.unregisterTaskAsync(TASK_NAME);
  } catch {
    // nothing registered
  }
}
