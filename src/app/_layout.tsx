import { useCallback, useEffect, useRef, useState } from 'react';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useFonts } from 'expo-font';
import { Unbounded_800ExtraBold, Unbounded_900Black } from '@expo-google-fonts/unbounded';
import {
  ReadexPro_400Regular,
  ReadexPro_500Medium,
  ReadexPro_600SemiBold,
  ReadexPro_700Bold,
} from '@expo-google-fonts/readex-pro';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { AppCrash, ScreenCrash } from '../components/CrashScreen';
import { IntroAnimation, IntroPlaying } from '../components/IntroAnimation';
// Defines the background deadline check; must load with the app, before any screen.
import '../reminders/backgroundRefresh';
import { configureNotifications, onMaterialAlertOpened } from '../reminders/notifications';
import { useColors, useIsDark } from '../theme';

// Keep the splash screen up until fonts and sign-in state are ready, so nothing flashes.
SplashScreen.preventAutoHideAsync().catch(() => {});

configureNotifications();

// The intro plays once per app start, not every time this layout re-renders.
let introPlayed = false;

// A screen that breaks shows ScreenCrash and the rest keeps working; AppCrash is for everything else.
export const unstable_settings = { screenErrorBoundary: ScreenCrash };
export { AppCrash as ErrorBoundary };

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Unbounded_800ExtraBold,
    Unbounded_900Black,
    ReadexPro_400Regular,
    ReadexPro_500Medium,
    ReadexPro_600SemiBold,
    ReadexPro_700Bold,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <RootStack fontsLoaded={fontsLoaded} />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootStack({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { status } = useAuth();
  const c = useColors();
  const dark = useIsDark();
  const ready = fontsLoaded && status !== 'loading';
  const [showIntro, setShowIntro] = useState(!introPlayed);
  const endIntro = useCallback(() => {
    introPlayed = true;
    setShowIntro(false);
  }, []);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.background).catch(() => {});
  }, [c.background]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // After logging out (or a token BAU rejected), always land on the welcome screen,
  // not straight inside the BAU sign-in page.
  const prevStatus = useRef(status);
  useEffect(() => {
    if (prevStatus.current === 'signedIn' && status === 'signedOut') {
      setTimeout(() => router.replace('/welcome'), 0);
    }
    prevStatus.current = status;
  }, [status]);

  // Tapping a "new material" alert opens that course's updates (or all of them, if several courses).
  const signedInNow = status === 'signedIn';
  useEffect(() => {
    if (!ready || !signedInNow) return;
    return onMaterialAlertOpened((courseId) =>
      courseId === undefined ? router.push('/new') : router.push({ pathname: '/course/[id]', params: { id: String(courseId) } }),
    );
  }, [ready, signedInNow]);

  if (!ready) return null;

  const signedIn = status === 'signedIn';
  return (
    <IntroPlaying.Provider value={showIntro}>
      <StatusBar style={showIntro || !dark ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.background },
          animation: 'slide_from_right',
        }}
      >
        {/* Only reachable when signed in. The redirects matter: without them the router opens any
            unguarded screen (privacy, report) when the one you were on disappears. */}
        <Stack.Protected guard={signedIn} redirectTo="/welcome">
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="new" />
          <Stack.Screen name="course/[id]" />
          <Stack.Screen name="folder" />
          <Stack.Screen name="read" />
          <Stack.Screen name="forum" />
          <Stack.Screen name="post/[id]" />
          <Stack.Screen name="search" options={{ animation: 'fade' }} />
          <Stack.Screen name="ask" />
          <Stack.Screen name="chats" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="plan" />
          <Stack.Screen name="doctors" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="start" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', gestureEnabled: false }} />
        </Stack.Protected>
        {/* Only reachable when signed out */}
        <Stack.Protected guard={!signedIn} redirectTo="/">
          <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
          <Stack.Screen name="sign-in" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        </Stack.Protected>
        {/* Reachable either way: a sign-in problem is the first thing worth reporting */}
        <Stack.Screen name="privacy" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="report" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      {/* Plays over the first screen, which is already loaded underneath */}
      {showIntro && <IntroAnimation onDone={endIntro} />}
    </IntroPlaying.Provider>
  );
}
