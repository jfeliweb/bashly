import { fileURLToPath } from 'node:url';

import withBundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs/config';
import createJiti from 'jiti';
import withNextIntl from 'next-intl/plugin';

const jiti = createJiti(fileURLToPath(import.meta.url));

// Deploy previews use their own address instead of https://bashly.app. Set before Env is
// loaded, so it validates the values the build will use.
const previewEnv = jiti('./src/utils/previewEnv').getPreviewEnv(process.env);
Object.assign(process.env, previewEnv);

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
      poweredByHeader: false,
      // Dev server only: allow opening the app at http://127.0.0.1:3000 (required for
      // Spotify OAuth) while Next dev serves it as localhost.
      allowedDevOrigins: ['127.0.0.1'],
      reactStrictMode: true,
      // Empty in production and locally.
      env: previewEnv,
      // Load the Resend SDK from node_modules at runtime instead of bundling it.
      // Resend has an optional `import("@react-email/render")` that only runs when
      // a `react` element is passed (we pass pre-rendered `html`). Bundling it makes
      // Turbopack follow that import into any stale copy of the package left in
      // Netlify's build cache, which then fails on `html-to-text`.
      serverExternalPackages: ['resend'],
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

    // The browser tunnel to Sentry is the route handler at src/app/monitoring/route.ts
    // (`tunnel: '/monitoring'` in src/instrumentation-client.ts), not `tunnelRoute`.

    // Delete generated client source maps after they are uploaded to Sentry,
    // so they are never publicly served.
    sourcemaps: {
      delete: true,
    },

    // Tree-shake the Sentry SDK's debug logging from the bundle (webpack and Turbopack builds).
    bundleSizeOptimizations: {
      excludeDebugStatements: true,
    },

    // Disable Sentry telemetry
    telemetry: false,
  },
);
