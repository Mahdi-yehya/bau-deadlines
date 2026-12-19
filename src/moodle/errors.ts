// What Moodle's error codes mean for noodle. Pure logic, so it can be unit-tested.

const TOKEN_GONE = new Set(['invalidtoken', 'invalidtokensession']);

/**
 * True when the login itself no longer works. "accessexception" only counts for the "who am I"
 * call: from any other call it means one course or feature is closed to this student, and
 * logging them out (which deletes their data) would be wrong.
 */
export function isLoginGone(wsfunction: string, code: string | undefined): boolean {
  if (!code) return false;
  return TOKEN_GONE.has(code) || (code === 'accessexception' && wsfunction === 'core_webservice_get_site_info');
}

// The account must do something on Moodle's own site first: new password, profile, or site policy.
const FINISH_SETUP = new Set(['forcepasswordchangenotice', 'usernotfullysetup', 'sitepolicynotagreed']);
const NOT_ALLOWED = new Set(['accessexception', 'servicenotavailable', 'servicerequireslogin', 'usernotallowed', 'missingrequiredcapability']);

export type SignInProblem = 'finishSetup' | 'notAllowed' | 'offline' | 'generic';

/** Why a sign-in failed, in terms a student can act on. */
export function signInProblem(e: unknown): SignInProblem {
  const code = (e as { errorcode?: string } | null)?.errorcode;
  if (code && FINISH_SETUP.has(code)) return 'finishSetup';
  if (code && NOT_ALLOWED.has(code)) return 'notAllowed';
  if (e instanceof TypeError) return 'offline'; // what fetch throws without a connection
  return 'generic';
}
