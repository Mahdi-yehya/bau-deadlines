import { useCallback, useRef, useState } from 'react';
import { strings } from '../data/en/strings';
import { getSiteInfo } from '../moodle/api';
import { signInProblem } from '../moodle/errors';
import { useAuth } from './AuthContext';
import { buildLaunchUrl, createPassport, isSignatureValid, parseTokenRedirect } from './token';

type Status = 'idle' | 'signingIn' | 'error';

/**
 * The token half of signing in, shared by the iOS browser login and the Android WebView login:
 * a fresh passport and launch URL, then turning Moodle's "moodlemobile://token=..." redirect
 * into a saved session.
 */
export function useTokenSignIn() {
  const t = strings.signIn;
  const { signIn } = useAuth();
  const [launch, setLaunch] = useState(newLaunch);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const handledRef = useRef(false);

  /** New passport and URL for another attempt. */
  const restart = useCallback(() => {
    handledRef.current = false;
    setError(null);
    setStatus('idle');
    setLaunch(newLaunch());
  }, []);

  const fail = useCallback((message: string) => {
    setError(message);
    setStatus('error');
  }, []);

  const handleTokenUrl = useCallback(
    async (url: string) => {
      if (handledRef.current) return; // the redirect can be reported more than once
      handledRef.current = true;
      setStatus('signingIn');
      try {
        // 1) Decode "signature:::token:::privatetoken", keep only signature + token.
        const { signature, token } = parseTokenRedirect(url);
        // 2) Make sure Moodle signed it for our passport.
        if (!(await isSignatureValid(signature, launch.passport))) return fail(t.errors.badSignature);
        // 3) Check the token works, then 4) save it. The app then moves to the home screen by itself.
        const info = await getSiteInfo(token);
        await signIn(token, info);
      } catch (e) {
        fail(t.errors[signInProblem(e)]); // plain words, never the raw error
      }
    },
    [launch.passport, signIn, fail, t],
  );

  return { launchUrl: launch.url, status, error, handledRef, handleTokenUrl, fail, restart };
}

function newLaunch() {
  const passport = createPassport();
  return { passport, url: buildLaunchUrl(passport) };
}
