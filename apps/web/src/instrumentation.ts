import * as Sentry from '@sentry/nextjs';

import { sentryDataCollection } from './libs/sentryDataCollection';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Node.js Sentry configuration
    Sentry.init({
      // Sentry DSN
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

      // Enable Spotlight in development
      spotlight: process.env.NODE_ENV === 'development',

      // Adjust this value in production, or use tracesSampler for greater control
      tracesSampleRate: 1,

      // Keep the Sentry 10 privacy defaults (no IPs, cookies, bodies, …)
      dataCollection: sentryDataCollection,

      // Setting this option to true will print useful information to the console while you're setting up Sentry.
      debug: false,
    });
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    // Edge Sentry configuration
    Sentry.init({
      // Sentry DSN
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

      // Enable Spotlight in development
      spotlight: process.env.NODE_ENV === 'development',

      // Adjust this value in production, or use tracesSampler for greater control
      tracesSampleRate: 1,

      // Keep the Sentry 10 privacy defaults (no IPs, cookies, bodies, …)
      dataCollection: sentryDataCollection,

      // Setting this option to true will print useful information to the console while you're setting up Sentry.
      debug: false,
    });
  }
}

// Reports errors thrown in Server Components, route handlers and the proxy (src/proxy.ts).
export const onRequestError = Sentry.captureRequestError;
