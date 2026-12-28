/**
 * Environment overrides for Netlify deploy previews and branch deploys.
 *
 * Netlify sets NEXT_PUBLIC_APP_URL and BETTER_AUTH_URL to https://bashly.app in every
 * context, so a preview's sign-in, links and QR codes would point at production.
 * DEPLOY_PRIME_URL holds the preview's own address, but Netlify provides it only while
 * building. next.config.mjs therefore passes these values to `env`, which writes them
 * into the server and browser bundles.
 *
 * Returns an empty object everywhere else, so production and local keep their own values.
 */
export function getPreviewEnv(
  env: Record<string, string | undefined>,
): Record<string, string> {
  const isPreview = env.CONTEXT === 'deploy-preview' || env.CONTEXT === 'branch-deploy';

  if (!isPreview || !env.DEPLOY_PRIME_URL) {
    return {};
  }

  return {
    NEXT_PUBLIC_APP_URL: env.DEPLOY_PRIME_URL,
    BETTER_AUTH_URL: env.DEPLOY_PRIME_URL,
    IS_PREVIEW_DEPLOY: 'true',
  };
}

/** True when a preview site would charge real cards because it still has live Stripe keys. */
export function isLiveStripeOnPreview(stripeSecretKey: string) {
  return process.env.IS_PREVIEW_DEPLOY === 'true' && /^[sr]k_live_/.test(stripeSecretKey);
}
