import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { X } from 'lucide-react-native';
import { isTokenRedirect } from '../../auth/token';
import { useTokenSignIn } from '../../auth/useTokenSignIn';
import { URL_SCHEME } from '../../config';
import { strings } from '../../data/en/strings';
import { space, useColors } from '../../theme';
import { IconButton } from '../IconButton';
import { NoodleLoader } from '../NoodleLoader';
import { SignInError } from './SignInError';

/**
 * iOS login: BAU's page opens in the system's secure browser sheet (ASWebAuthenticationSession).
 * The sheet shows the real address bar, supports password autofill, and hands the
 * "moodlemobile://" redirect straight back to noodle; no other app can receive it.
 * Our yellow loading screen sits behind the sheet, and shows "Signing you in…" after it closes.
 */
export function BrowserSignIn({ onClose }: { onClose: () => void }) {
  const t = strings.signIn;
  const c = useColors();
  const { launchUrl, status, error, handleTokenUrl, fail, restart } = useTokenSignIn();
  const openedFor = useRef<string | null>(null);

  useEffect(() => {
    if (openedFor.current === launchUrl) return; // open once per attempt
    openedFor.current = launchUrl;
    let active = true;

    (async () => {
      try {
        const result = await WebBrowser.openAuthSessionAsync(launchUrl, `${URL_SCHEME}://`, {
          // Private session: no BAU cookies shared with Safari, so "Log out and delete my data"
          // really logs out, and iOS skips its "wants to use … to sign in" prompt.
          preferEphemeralSession: true,
        });
        if (!active) return;
        if (result.type === 'success') {
          if (isTokenRedirect(result.url)) await handleTokenUrl(result.url);
          else fail(t.errors.generic);
        } else {
          onClose(); // closed or cancelled by the student
        }
      } catch {
        if (active) fail(t.errors.pageFailed);
      }
    })();

    return () => {
      active = false;
    };
  }, [launchUrl, handleTokenUrl, fail, onClose, t]);

  if (status === 'error') {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
        <View style={styles.bar}>
          <IconButton icon={X} label={t.close} onPress={onClose} />
        </View>
        <SignInError message={error} onRetry={restart} />
      </SafeAreaView>
    );
  }

  return <NoodleLoader label={status === 'signingIn' ? t.signingIn : t.opening} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { flexDirection: 'row', justifyContent: 'flex-end', paddingEnd: space.xs, paddingTop: space.xs },
});
