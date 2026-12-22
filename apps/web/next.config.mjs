import { fileURLToPath } from 'node:url';

import withBundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs/config';
import createJiti from 'jiti';
import withNextIntl from 'next-intl/plugin';

const jiti = createJiti(fileURLToPath(import.meta.url));

jiti('./src/libs/Env');

const withNextIntlConfig = withNextIntl('./src/libs/i18n.ts');

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

/** @type {import('next').NextConfig} */
export default withSentryConfig(
  bundleAnalyzer(
    withNextIntlConfig({
      eslint: {
        dirs: ['.'],
      },
      poweredByHeader: false,
      // Dev server only: allow opening the app at http://127.0.0.1:3000 (required for
      // Spotify OAuth) while Next dev serves it as localhost.
      allowedDevOrigins: ['127.0.0.1'],
      reactStrictMode: true,
      async headers() {
        return [
          {
            source: '/(.*)',
            headers: securityHeaders,
          },
        ];
      },
      images: {
        remotePatterns: [
          {
            protocol: 'https',
            hostname: (process.env.R2_PUBLIC_DOMAIN ?? '').replace(
              /^https?:\/\//,
              '',
            ),
          },
        ],
      },
    }),
  ),
  {
    // For all available options, see:
    // https://github.com/getsentry/sentry-webpack-plugin#options
    org: 'bashly',
    project: 'bashly-web',

    // Only print logs for uploading source maps in CI
    silent: !process.env.CI,

    // For all available options, see:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

    // Upload a larger set of source maps for prettier stack traces (increases build time)
    widenClientFileUpload: true,

    // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
    // Disabled in development to avoid proxy ETIMEDOUT when Sentry ingest is slow/unreachable.
    // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
    // side errors will fail.
    ...(process.env.NODE_ENV === 'production' && { tunnelRoute: '/monitoring' }),

    // Delete generated client source maps after they are uploaded to Sentry,
    // so they are never publicly served (replaces the removed `hideSourceMaps`).
    sourcemaps: {
      deleteSourcemapsAfterUpload: true,
    },

    webpack: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      treeshake: {
        removeDebugLogging: true,
      },

      // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
      // See the following for more information:
      // https://docs.sentry.io/product/crons/
      // https://vercel.com/docs/cron-jobs
      automaticVercelMonitors: true,
    },

    // Disable Sentry telemetry
    telemetry: false,
  },
);
