// Fixed settings for BAU Moodle. Change these in one place only.
export const MOODLE_URL = 'https://moodle.bau.edu.lb';

// The web service the official Moodle app uses. BAU has it enabled.
export const MOODLE_SERVICE = 'moodle_mobile_app';

// Moodle sends the token back to "<URL_SCHEME>://token=...".
export const URL_SCHEME = 'moodlemobile';

// The only sites the sign-in window may show: BAU Moodle and BAU's sign-in system.
export const ALLOWED_SIGN_IN_HOSTS = ['moodle.bau.edu.lb', 'eis.bau.edu.lb'];

/**
 * Development only: fill the app with sample data to check the design without logging in.
 * EXPO_PUBLIC_DEMO=1 (deadlines) | empty | error | loading. Ignored in release builds.
 */
export const DEMO: 'list' | 'empty' | 'error' | 'loading' | null = (() => {
  if (!__DEV__) return null;
  const v = process.env.EXPO_PUBLIC_DEMO;
  if (v === '1') return 'list';
  if (v === 'empty' || v === 'error' || v === 'loading') return v;
  return null;
})();
