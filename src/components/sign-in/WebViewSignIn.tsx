import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewNavigation } from 'react-native-webview/lib/WebViewTypes';
import { LockKeyhole, X } from 'lucide-react-native';
import { isTokenRedirect } from '../../auth/token';
import { useTokenSignIn } from '../../auth/useTokenSignIn';
import { ALLOWED_SIGN_IN_HOSTS } from '../../config';
import { strings } from '../../data/en/strings';
import { border, space, useColors } from '../../theme';
import { AppText } from '../AppText';
import { IconButton } from '../IconButton';
import { NoodleLoader } from '../NoodleLoader';
import { SignInError } from './SignInError';

function hostOf(url: string): string {
  return url.match(/^https?:\/\/([^/?#:]+)/i)?.[1]?.toLowerCase() ?? '';
}

/**
 * Android login: BAU's own sign-in page, untouched, inside our frame:
 * our top bar (lock, title, current site, close), a branded loading screen,
 * and navigation locked to BAU Moodle and BAU's sign-in system.
 * The token redirect is caught inside the app, so no other app can receive it.
 */
export function WebViewSignIn({ onClose }: { onClose: () => void }) {
  const t = strings.signIn;
  const c = useColors();
  const { launchUrl, status, error, handledRef, handleTokenUrl, fail, restart } = useTokenSignIn();
  const [pageLoaded, setPageLoaded] = useState(false);
  const [host, setHost] = useState('moodle.bau.edu.lb');

  const retry = () => {
    setPageLoaded(false);
    restart();
  };

  // Called before every page load. Returning false stops it.
  const onShouldStartLoadWithRequest = (req: ShouldStartLoadRequest) => {
    if (isTokenRedirect(req.url)) {
      handleTokenUrl(req.url);
      return false;
    }
    // Frames inside the page (e.g. a captcha) are allowed; the main page must stay on BAU's sites.
    if ((req as { isTopFrame?: boolean }).isTopFrame === false) return true;
    if (req.url.startsWith('about:')) return true;
    return ALLOWED_SIGN_IN_HOSTS.includes(hostOf(req.url));
  };

  const onNavigationStateChange = (nav: WebViewNavigation) => {
    if (isTokenRedirect(nav.url)) return void handleTokenUrl(nav.url); // some Android versions report it here
    const h = hostOf(nav.url);
    if (h) setHost(h);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.background }]} edges={['top', 'bottom']}>
      <View style={[styles.bar, { borderColor: c.line }]}>
        <LockKeyhole size={20} color={c.text} strokeWidth={2.25} />
        <View style={styles.barText}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {t.title}
          </AppText>
          {/* Shows the real site, so students can see it's BAU */}
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {host}
          </AppText>
        </View>
        <IconButton icon={X} label={t.close} onPress={onClose} />
      </View>

      <View style={styles.body}>
        {status !== 'error' && (
          <WebView
            key={launchUrl}
            source={{ uri: launchUrl }}
            // Let every URL reach our handler. Without this, "moodlemobile://" would be
            // passed to the phone, and another installed Moodle app could take the token.
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
            onNavigationStateChange={onNavigationStateChange}
            onLoadEnd={() => setPageLoaded(true)}
            onError={(e) => {
              const url = e.nativeEvent.url;
              if (isTokenRedirect(url)) handleTokenUrl(url);
              else if (!handledRef.current) fail(t.errors.pageFailed);
            }}
            // No cookies or cache kept after sign-in.
            incognito
            style={{ backgroundColor: c.background }}
          />
        )}

        {!pageLoaded && status === 'idle' && (
          <Animated.View exiting={FadeOut.duration(220)} style={StyleSheet.absoluteFill}>
            <NoodleLoader label={t.opening} />
          </Animated.View>
        )}
        {status === 'signingIn' && <NoodleLoader label={t.signingIn} />}
        {status === 'error' && <SignInError message={error} onRetry={retry} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingStart: space.lg,
    paddingEnd: space.xs,
    paddingVertical: space.xs,
    borderBottomWidth: border.card,
  },
  barText: { flex: 1 },
  body: { flex: 1 },
});
