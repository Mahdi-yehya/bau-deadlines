import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { forgetChats } from '../ai/chatStore';
import { DEMO } from '../config';
import { forgetCourseIcons } from '../courses/store';
import { deleteAllFiles } from '../files/files';
import { forgetDoctors } from '../doctors/store';
import { demoUser } from '../demo/data';
import { beginDemo, DEMO_TOKEN, endDemo, resumeDemo } from '../demo/mode';
import { getSiteInfo, MoodleError, type SiteInfo } from '../moodle/api';
import { forgetMaterial } from '../material/store';
import { forgetPlan } from '../plan/store';
import { stopBackgroundRefresh } from '../reminders/backgroundRefresh';
import { clearReminders } from '../reminders/notifications';
import { deleteAllData, loadToken, saveToken } from './storage';

/** "Log out and delete my data": reminders and alerts, the background check, the token and everything saved. */
async function wipeEverything() {
  await clearReminders();
  await stopBackgroundRefresh();
  forgetChats(); // first, so an answer on its way can't be saved after the wipe
  forgetDoctors();
  await deleteAllData();
  forgetMaterial();
  forgetDoctors(); // again: a screen still open may have reloaded it during the wipe
  forgetPlan();
  deleteAllFiles(); // Moodle files saved on the phone
  forgetCourseIcons();
}

type Auth = {
  status: 'loading' | 'signedOut' | 'signedIn';
  token: string | null;
  /** Null while offline at startup: we still have a token, just no name yet. */
  user: SiteInfo | null;
  /** Looking around with made-up courses, not signed in to BAU. */
  demo: boolean;
  startDemo: () => Promise<void>;
  signIn: (token: string, user: SiteInfo) => Promise<void>;
  /** Log out and delete my data. */
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Auth['status']>(DEMO ? 'signedIn' : 'loading');
  const [token, setToken] = useState<string | null>(DEMO ? DEMO_TOKEN : null);
  const [user, setUser] = useState<SiteInfo | null>(DEMO ? demoUser : null);

  // On launch: is there a saved token, and does Moodle still accept it?
  useEffect(() => {
    if (DEMO) return;
    let cancelled = false;
    (async () => {
      const saved = await loadToken().catch(() => null);
      if (cancelled) return;
      if (!saved) {
        const demo = await resumeDemo();
        if (cancelled) return;
        if (!demo) return setStatus('signedOut');
        setToken(DEMO_TOKEN);
        setUser(demoUser);
        return setStatus('signedIn');
      }
      setToken(saved);
      setStatus('signedIn'); // open straight away; check the token in the background
      try {
        const info = await getSiteInfo(saved);
        if (!cancelled) setUser(info);
      } catch (e) {
        if (e instanceof MoodleError && e.isAuthError) {
          // Token was reset or expired: wipe everything and ask to log in again.
          await wipeEverything();
          if (!cancelled) {
            setToken(null);
            setStatus('signedOut');
          }
        }
        // Offline: keep the token, the home screen shows "Can't reach Moodle".
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (newToken: string, info: SiteInfo) => {
    await saveToken(newToken);
    setToken(newToken);
    setUser(info);
    setStatus('signedIn');
  }, []);

  const startDemo = useCallback(async () => {
    await beginDemo();
    setToken(DEMO_TOKEN);
    setUser(demoUser);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    endDemo(); // first, so nothing made-up can be loaded again during the wipe
    if (!DEMO) await wipeEverything();
    setToken(null);
    setUser(null);
    setStatus('signedOut');
  }, []);

  const value = useMemo(
    () => ({ status, token, user, demo: token === DEMO_TOKEN, startDemo, signIn, signOut }),
    [status, token, user, startDemo, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
