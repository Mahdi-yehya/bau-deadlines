import { MOODLE_URL } from '../config';
import { DEMO_TOKEN } from '../demo/mode';
import { decodeEntities } from '../utils/decodeEntities';
import { isLoginGone } from './errors';

/** A Moodle error. `isAuthError` means the token is no longer valid: log in again. */
export class MoodleError extends Error {
  constructor(
    message: string,
    public readonly errorcode?: string,
    public readonly isAuthError = false,
  ) {
    super(message);
    this.name = 'MoodleError';
  }
}

/** Calls one Moodle web service function, the same way test-moodle.mjs does. */
export async function callMoodle<T>(
  token: string,
  wsfunction: string,
  params: Record<string, string | number> = {},
): Promise<T> {
  if (token === DEMO_TOKEN) throw new MoodleError('The demo never contacts Moodle.');
  const body = new URLSearchParams({ wstoken: token, wsfunction, moodlewsrestformat: 'json' });
  for (const [key, value] of Object.entries(params)) body.append(key, String(value));

  const res = await fetch(`${MOODLE_URL}/webservice/rest/server.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!res.ok) throw new MoodleError(`Moodle answered with HTTP ${res.status}.`);

  const data = await res.json().catch(() => {
    throw new MoodleError('Moodle did not answer with data.', 'notjson'); // e.g. a maintenance page
  });
  if (data && typeof data === 'object' && 'exception' in data) {
    const code: string | undefined = data.errorcode;
    throw new MoodleError(data.message ?? 'Moodle returned an error.', code, isLoginGone(wsfunction, code));
  }
  return data as T;
}

export type SiteInfo = {
  userid: number;
  fullname: string;
  sitename: string;
};

export async function getSiteInfo(token: string): Promise<SiteInfo> {
  const info = await callMoodle<SiteInfo>(token, 'core_webservice_get_site_info');
  return { ...info, fullname: decodeEntities(info.fullname), sitename: decodeEntities(info.sitename) };
}
