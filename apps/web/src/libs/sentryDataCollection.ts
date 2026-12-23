/**
 * What the Sentry SDK may collect about requests and users.
 *
 * Sentry 11 collects everything by default (IP addresses, cookies, headers, request bodies, query values,
 * database query data). These values keep the Sentry 10 defaults (`sendDefaultPii: false`), as given in
 * Sentry's v10 to v11 migration guide. Session Replay has its own privacy options in `instrumentation-client.ts`.
 *
 * Data passed to `Sentry.setUser()` and the context the app adds with `logError` / `logWarn` are still sent.
 */
const ipHeaderFragments = ['forwarded', '-ip', 'remote-', 'via', '-user'];

export const sentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { deny: ipHeaderFragments },
    response: { deny: ipHeaderFragments },
  },
  httpBodies: [],
  urlQueryParams: { deny: ipHeaderFragments },
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  graphQL: { document: false, variables: false },
};
