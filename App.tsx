import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { deleteAllData, loadToken } from './src/auth/storage';
import { Button } from './src/components/Button';
import { strings } from './src/data/en/strings';
import { getSiteInfo, MoodleError, type SiteInfo } from './src/moodle/api';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { colors, space } from './src/theme';

type State =
  | { kind: 'loading' }
  | { kind: 'loggedOut' }
  | { kind: 'loggedIn'; info: SiteInfo }
  | { kind: 'offline' };

export default function App() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  // On launch: is there a saved token, and does Moodle still accept it?
  const restore = useCallback(async () => {
    setState({ kind: 'loading' });
    const token = await loadToken();
    if (!token) return setState({ kind: 'loggedOut' });
    try {
      setState({ kind: 'loggedIn', info: await getSiteInfo(token) });
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) {
        // Token was revoked or expired: wipe it and ask to log in again.
        await deleteAllData();
        setState({ kind: 'loggedOut' });
      } else {
        setState({ kind: 'offline' });
      }
    }
  }, []);

  useEffect(() => {
    restore();
  }, [restore]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {state.kind === 'loading' && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.ink} accessibilityLabel={strings.startup.loading} />
        </View>
      )}
      {state.kind === 'offline' && (
        <View style={styles.center}>
          <Text style={styles.message}>{strings.startup.offline}</Text>
          <Button label={strings.startup.retry} onPress={restore} />
          <Button
            label={strings.home.logout}
            variant="danger"
            onPress={async () => {
              await deleteAllData();
              setState({ kind: 'loggedOut' });
            }}
          />
        </View>
      )}
      {state.kind === 'loggedOut' && <LoginScreen onLoggedIn={(info) => setState({ kind: 'loggedIn', info })} />}
      {state.kind === 'loggedIn' && (
        <HomeScreen info={state.info} onLoggedOut={() => setState({ kind: 'loggedOut' })} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.paper,
    alignItems: 'stretch',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.md,
  },
  message: { fontSize: 16, lineHeight: 22, color: colors.ink },
});
