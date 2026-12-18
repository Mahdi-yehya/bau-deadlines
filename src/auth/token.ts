import * as Crypto from 'expo-crypto';
import { MOODLE_SERVICE, MOODLE_URL, URL_SCHEME } from '../config';

/**
 * A random one-time value. Moodle mixes it into the signature it sends back,
 * so we can check that the token answers *our* login request.
 */
export function createPassport(): string {
  return Crypto.randomUUID().replace(/-/g, '');
}

/** The page the WebView opens. The student logs in through BAU SSO there. */
export function buildLaunchUrl(passport: string): string {
  const params = new URLSearchParams({
    service: MOODLE_SERVICE,
    passport,
    urlscheme: URL_SCHEME,
  });
  return `${MOODLE_URL}/admin/tool/mobile/launch.php?${params.toString()}`;
}

/** True for the final "moodlemobile://..." redirect that carries the token. */
export function isTokenRedirect(url: string | undefined | null): url is string {
  return !!url && url.toLowerCase().startsWith(`${URL_SCHEME}://`);
}

export type ParsedToken = { signature: string; token: string };

/**
 * Turns "moodlemobile://token=<base64>" into its parts.
 * The decoded text is "signature:::token:::privatetoken".
 * We return only the signature (to verify) and the token. The private token is dropped here.
 */
export function parseTokenRedirect(url: string): ParsedToken {
  const match = url.match(/token=([^&#\s]+)/i);
  if (!match) throw new Error('The login answer from Moodle had no token in it.');

  // Remove URL escaping and any trailing slash some platforms add.
  const base64 = decodeURIComponent(match[1]).replace(/\/+$/, '');

  let decoded: string;
  try {
    decoded = atob(base64);
  } catch {
    throw new Error('The token from Moodle could not be read.');
  }

  const [signature, token] = decoded.split(':::');
  if (!signature || !token) throw new Error('The token from Moodle is not in the expected format.');
  return { signature, token };
}

/**
 * Moodle signs the answer as md5(site URL + passport).
 * We try https and http forms of the site URL, like the official app does,
 * in case Moodle's configured address differs slightly from ours.
 */
export async function isSignatureValid(signature: string, passport: string): Promise<boolean> {
  const base = MOODLE_URL.replace(/\/+$/, '');
  const variants = [base, base.replace(/^https:/, 'http:')];
  for (const site of variants) {
    const expected = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.MD5, site + passport);
    if (expected.toLowerCase() === signature.toLowerCase()) return true;
  }
  return false;
}
