import { useCallback } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { BrowserSignIn } from '../components/sign-in/BrowserSignIn';
import { WebViewSignIn } from '../components/sign-in/WebViewSignIn';

/**
 * Log in with BAU.
 * - iOS: the system's secure browser sheet. It hands the moodlemobile:// redirect only to noodle.
 * - Android: our WebView frame. On Android a moodlemobile:// redirect from the browser would go
 *   through the phone's link system, where the official Moodle app (or any app claiming that
 *   scheme) could receive the token instead. Inside the WebView, noodle catches it first.
 * Both use the same token handling (src/auth/useTokenSignIn.ts).
 */
export default function SignIn() {
  const close = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/welcome');
  }, []);

  return Platform.OS === 'ios' ? <BrowserSignIn onClose={close} /> : <WebViewSignIn onClose={close} />;
}
