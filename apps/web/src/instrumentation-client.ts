// This file configures the initialization of Sentry on the client.
// The config you add here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from '@sentry/nextjs';
import * as Spotlight from '@spotlightjs/spotlight';

import { sentryDataCollection } from './libs/sentryDataCollection';

Sentry.init({
  // Sentry DSN
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Adjust this value in production, or use tracesSampler for greater control
  tracesSampleRate: 1,

  // Keep the Sentry 10 privacy defaults (no IPs, cookies, bodies, …)
  dataCollection: sentryDataCollection,

  // Send events through our own route (src/app/monitoring/route.ts) so ad-blockers don't drop them.
  // Off in development, where events go straight to Sentry (and Spotlight).
  ...(process.env.NODE_ENV === 'production' && { tunnel: '/monitoring' }),

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  replaysOnErrorSampleRate: 1.0,

  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // You can remove this option if you're not planning to use the Sentry Session Replay feature:
  integrations: [
    Sentry.replayIntegration({
      // Additional Replay configuration goes in here, for example:
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});

if (process.env.NODE_ENV === 'development') {
  Spotlight.init();
}

// Instruments client-side navigations for Sentry performance tracing.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
