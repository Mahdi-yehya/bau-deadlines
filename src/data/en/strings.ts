// All English text lives here, so Arabic (src/data/ar/strings.ts) can be added later.
export const strings = {
  appName: 'BAU Deadlines',
  login: {
    title: 'All your Moodle deadlines in one place',
    subtitle: 'Log in with your BAU account. Your password goes only to BAU, never to this app.',
    button: 'Log in with BAU',
    cancel: 'Cancel',
    checking: 'Checking your login…',
    errors: {
      badSignature: 'This login answer did not match the request. Please try again.',
      generic: 'Login did not finish. Please try again.',
      pageFailed: 'Could not open the BAU login page. Check your connection and try again.',
    },
  },
  home: {
    loggedInAs: 'Logged in as',
    logout: 'Log out and delete my data',
    confirmTitle: 'Log out?',
    confirmBody: 'This deletes your Moodle token and everything this app saved on this phone.',
    confirmYes: 'Log out and delete',
    confirmNo: 'Cancel',
  },
  startup: {
    loading: 'Loading…',
    offline: 'Could not reach BAU Moodle. Check your connection.',
    retry: 'Try again',
  },
} as const;
