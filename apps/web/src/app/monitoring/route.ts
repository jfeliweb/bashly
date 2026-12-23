// Sentry tunnel: the browser SDK sends events here (`tunnel: '/monitoring'` in
// `src/instrumentation-client.ts`) so ad-blockers don't drop them. The handler forwards
// envelopes for the server SDK's own DSN to Sentry and rejects others; it does not forward
// request headers such as cookies. `/monitoring` is excluded from the proxy matcher.
export { POST } from '@sentry/nextjs/tunnel';
