import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewNavigation } from 'react-native-webview/lib/WebViewTypes';
import { LockKeyhole, RefreshCw, X } from 'lucide-react-native';
import { useAuth } from '../auth/AuthContext';
import { buildLaunchUrl, createPassport, isSignatureValid, isTokenRedirect, parseTokenRedirect } from '../auth/token';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { NoodleLoader } from '../components/NoodleLoader';
import { ALLOWED_SIGN_IN_HOSTS } from '../config';
import { strings } from '../data/en/strings';
import { getSiteInfo } from '../moodle/api';
import { border, space, useColors } from '../theme';

type Phase = 'opening' | 'page' | 'signingIn' | 'error';

function hostOf(url: string): string {
  return url.match(/^https?:\/\/([^/?#:]+)/i)?.[1]?.toLowerCase() ?? '';
}

/**
 * BAU's own sign-in page, untouched, inside our frame:
 * our top bar (lock, title, current site, close), a branded loading screen,
 * and navigation locked to BAU Moodle and BAU's sign-in system.
 */
export default function SignIn() {
  const t = strings.signIn;
  const c = useColors();
  const { signIn } = useAuth();

  const [launchUrl, setLaunchUrl] = useState(() => {
    const passport = createPassport();
    return { passport, url: buildLaunchUrl(passport) };
  });
  const [phase, setPhase] = useState<Phase>('opening');
  const [host, setHost] = useState('moodle.bau.edu.lb');
  const [error, setError] = useState<string | null>(null);
  const handledRef = useRef(false);

  const restart = () => {
    const passport = createPassport();
    handledRef.current = false;
    setError(null);
    setPhase('opening');
    setLaunchUrl({ passport, url: buildLaunchUrl(passport) });
  };

  const handleTokenUrl = useCallback(
    async (url: string) => {
      if (handledRef.current) return;
      handledRef.current = true;
      setPhase('signingIn');
      try {
        // 1) Decode "signature:::token:::privatetoken", keep only signature + token.
        const { signature, token } = parseTokenRedirect(url);
        // 2) Make sure Moodle signed it for our passport.
        if (!(await isSignatureValid(signature, launchUrl.passport))) throw new Error(t.errors.badSignature);
        // 3) Check the token works, then 4) save it. The app then moves to the home screen by itself.
        const info = await getSiteInfo(token);
        await signIn(token, info);
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : t.errors.generic);
        setPhase('error');
      }
    },
    [launchUrl.passport, signIn, t],
  );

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
    if (isTokenRedirect(nav.url)) return handleTokenUrl(nav.url); // some Android versions report it here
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
        <IconButton icon={X} label={t.close} onPress={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))} />
      </View>

      <View style={styles.body}>
        {phase !== 'error' && (
          <WebView
            key={launchUrl.url}
            source={{ uri: launchUrl.url }}
            // Let every URL reach our handler. Without this, "moodlemobile://" would be
            // passed to the phone, and another installed Moodle app could take the token.
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
            onNavigationStateChange={onNavigationStateChange}
            onLoadEnd={() => setPhase((p) => (p === 'opening' ? 'page' : p))}
            onError={(e) => {
              const url = e.nativeEvent.url;
              if (isTokenRedirect(url)) handleTokenUrl(url);
              else if (!handledRef.current) {
                setError(t.errors.pageFailed);
                setPhase('error');
              }
            }}
            // No cookies or cache kept after sign-in.
            incognito
            style={{ backgroundColor: c.background }}
          />
        )}

        {phase === 'opening' && (
          <Animated.View exiting={FadeOut.duration(220)} style={StyleSheet.absoluteFill}>
            <NoodleLoader label={t.opening} />
          </Animated.View>
        )}
        {phase === 'signingIn' && <NoodleLoader label={t.signingIn} />}
        {phase === 'error' && (
          <View style={styles.error}>
            <AppText variant="section" accessibilityRole="header">
              {t.errorTitle}
            </AppText>
            <AppText variant="body" tone="muted" accessibilityLiveRegion="polite">
              {error}
            </AppText>
            <Button label={t.retry} icon={RefreshCw} onPress={restart} />
          </View>
        )}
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
  error: { flex: 1, justifyContent: 'center', padding: space.xl, gap: space.md, alignItems: 'flex-start' },
});
