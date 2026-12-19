import { useCallback, useEffect, useRef, useState } from 'react';
import { demoDeadlines } from '../demo/data';
import { demoKind } from '../demo/mode';
import { getSiteInfo, MoodleError } from '../moodle/api';
import { fetchDeadlines, type Deadline } from '../moodle/deadlines';
import { syncReminders } from '../reminders/notifications';
import { saveCachedDeadlines } from '../storage/deadlinesCache';
import { loadDone, saveDone } from '../storage/done';

type State = {
  status: 'loading' | 'ready' | 'error';
  items: Deadline[];
  updatedAt: number | null;
  refreshing: boolean;
};

/** Loads deadlines, keeps the "done" list, and handles pull-to-refresh. */
export function useDeadlines(token: string | null, userId: number | null, onAuthError: () => void) {
  const [state, setState] = useState<State>({ status: 'loading', items: [], updatedAt: null, refreshing: false });
  const [done, setDone] = useState<Set<string>>(new Set());
  const loadingRef = useRef(false);

  useEffect(() => {
    loadDone().then(setDone);
  }, []);

  const load = useCallback(
    async (mode: 'initial' | 'refresh') => {
      if (!token || loadingRef.current) return;
      loadingRef.current = true;
      if (mode === 'refresh') setState((s) => ({ ...s, refreshing: true }));
      try {
        let items: Deadline[];
        const demo = demoKind();
        if (demo) {
          await new Promise((r) => setTimeout(r, 900));
          if (demo === 'loading') return; // stay on the skeleton
          if (demo === 'error') throw new Error('demo error');
          if (!demoKind()) return; // left the demo meanwhile: save nothing
          items = demoDeadlines(demo);
        } else {
          // userId is null when we started offline: ask Moodle who we are first.
          const uid = userId ?? (await getSiteInfo(token)).userid;
          items = await fetchDeadlines(token, uid);
        }
        setState({ status: 'ready', items, updatedAt: Date.now(), refreshing: false });
        // Keep a copy for reminders, then reschedule them from the fresh list.
        saveCachedDeadlines(items).then(syncReminders).catch(() => {});
      } catch (e) {
        if (e instanceof MoodleError && e.isAuthError) return onAuthError();
        // Keep showing the last list if we have one; only show the error screen when empty.
        setState((s) => ({ ...s, status: s.items.length ? 'ready' : 'error', refreshing: false }));
      } finally {
        loadingRef.current = false;
      }
    },
    [token, userId, onAuthError],
  );

  useEffect(() => {
    // Fetching data when the screen opens is what this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load('initial');
  }, [load]);

  const markDone = useCallback((key: string) => {
    setDone((prev) => {
      const next = new Set(prev).add(key);
      saveDone(next).then(syncReminders).catch(() => {}); // no reminders for ticked-off work
      return next;
    });
  }, []);

  const undoDone = useCallback((key: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      next.delete(key);
      saveDone(next).then(syncReminders).catch(() => {}); // no reminders for ticked-off work
      return next;
    });
  }, []);

  return { ...state, done, refresh: () => load('refresh'), retry: () => load('initial'), markDone, undoDone };
}
