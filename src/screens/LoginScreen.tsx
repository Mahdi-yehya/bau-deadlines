import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewNavigation } from 'react-native-webview/lib/WebViewTypes';
import { saveToken } from '../auth/storage';
import { buildLaunchUrl, createPassport, isSignatureValid, isTokenRedirect, parseTokenRedirect } from '../auth/token';
import { Button } from '../components/Button';
import { strings } from '../data/en/strings';
import { getSiteInfo, type SiteInfo } from '../moodle/api';
import { colors, space } from '../theme';

type Props = { onLoggedIn: (info: SiteInfo) => void };

export function LoginScreen({ onLoggedIn }: Props) {
  const t = strings.login;
  const [launchUrl, setLaunchUrl] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The passport for the current attempt, and a guard so we handle the redirect only once.
  const passportRef = useRef('');
  const handledRef = useRef(false);

  const startLogin = () => {
    const passport = createPassport();
    passportRef.current = passport;
    handledRef.current = false;
    setError(null);
    setLaunchUrl(buildLaunchUrl(passport));
  };

  const closeWebView = () => setLaunchUrl(null);

  const handleTokenUrl = useCallback(
    async (url: string) => {
      if (handledRef.current) return;
      handledRef.current = true;
      setLaunchUrl(null); // close the WebView right away
      setChecking(true);
      try {
        // 1) Decode "signature:::token:::privatetoken" and keep only signature + token.
        const { signature, token } = parseTokenRedirect(url);
        // 2) Make sure Moodle signed it for our passport.
        if (!(await isSignatureValid(signature, passportRef.current))) {
          throw new Error(t.errors.badSignature);
        }
        // 3) Check the token works before saving it.
        const info = await getSiteInfo(token);
        // 4) Save only the token, in encrypted storage.
        await saveToken(token);
        onLoggedIn(info);
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : t.errors.generic);
      } finally {
        passportRef.current = '';
        setChecking(false);
      }
    },
    [onLoggedIn, t],
  );

  // Called before every page load. Returning false stops the load.
  const onShouldStartLoadWithRequest = (req: ShouldStartLoadRequest) => {
    if (isTokenRedirect(req.url)) {
      handleTokenUrl(req.url);
      return false;
    }
    return true;
  };

  // Backup: some Android versions report the redirect here instead.
  const onNavigationStateChange = (nav: WebViewNavigation) => {
    if (isTokenRedirect(nav.url)) handleTokenUrl(nav.url);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.brand}>{strings.appName}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {t.title}
        </Text>
        <Text style={styles.subtitle}>{t.subtitle}</Text>
      </View>

      <View style={styles.footer}>
        {error && (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        )}
        {checking ? (
          <View style={styles.checking}>
            <ActivityIndicator color={colors.ink} />
            <Text style={styles.subtitle}>{t.checking}</Text>
          </View>
        ) : (
          <Button label={t.button} onPress={startLogin} />
        )}
      </View>

      <Modal visible={!!launchUrl} animationType="slide" onRequestClose={closeWebView}>
        <SafeAreaView style={styles.webWrap}>
          <View style={styles.webBar}>
            <Button label={t.cancel} variant="ghost" onPress={closeWebView} />
          </View>
          {launchUrl && (
            <WebView
              source={{ uri: launchUrl }}
              // Let every URL reach our handler. Without this, "moodlemobile://" would be
              // passed to the phone, and another installed Moodle app could take the token.
              originWhitelist={['*']}
              onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
              onNavigationStateChange={onNavigationStateChange}
              onError={(e) => {
                // A failed load of the "moodlemobile://" URL still carries the token.
                const url = e.nativeEvent.url;
                if (isTokenRedirect(url)) handleTokenUrl(url);
                else if (!handledRef.current) {
                  setLaunchUrl(null);
                  setError(t.errors.pageFailed);
                }
              }}
              // No cookies or cache kept after the WebView closes.
              incognito
              startInLoadingState
              renderLoading={() => <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.ink} />}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, paddingHorizontal: space.lg },
  content: { flex: 1, justifyContent: 'center', gap: space.md },
  brand: { fontSize: 14, fontWeight: '700', color: colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
  title: { fontSize: 34, lineHeight: 40, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: 16, lineHeight: 22, color: colors.muted },
  footer: { paddingBottom: space.lg, gap: space.md },
  error: { fontSize: 15, lineHeight: 21, color: colors.danger },
  checking: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 52 },
  webWrap: { flex: 1, backgroundColor: colors.paper },
  webBar: { flexDirection: 'row', justifyContent: 'flex-end', borderBottomWidth: 1, borderColor: colors.border },
});
