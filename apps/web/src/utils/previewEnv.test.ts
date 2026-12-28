import { afterEach, describe, expect, it, vi } from 'vitest';

import { getPreviewEnv, isLiveStripeOnPreview } from './previewEnv';

const DEPLOY_PRIME_URL = 'https://deploy-preview-1--bashly-web.netlify.app';

describe('getPreviewEnv', () => {
  it.each(['deploy-preview', 'branch-deploy'])('uses the site\'s own address on a %s', (CONTEXT) => {
    expect(getPreviewEnv({ CONTEXT, DEPLOY_PRIME_URL })).toEqual({
      NEXT_PUBLIC_APP_URL: DEPLOY_PRIME_URL,
      BETTER_AUTH_URL: DEPLOY_PRIME_URL,
      IS_PREVIEW_DEPLOY: 'true',
    });
  });

  it('changes nothing in production, where Netlify also sets DEPLOY_PRIME_URL', () => {
    expect(getPreviewEnv({ CONTEXT: 'production', DEPLOY_PRIME_URL })).toEqual({});
  });

  it('changes nothing outside Netlify', () => {
    expect(getPreviewEnv({})).toEqual({});
  });
});

describe('isLiveStripeOnPreview', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is true only for a live key on a preview', () => {
    vi.stubEnv('IS_PREVIEW_DEPLOY', 'true');

    expect(isLiveStripeOnPreview('sk_live_x')).toBe(true);
    expect(isLiveStripeOnPreview('rk_live_x')).toBe(true);
    expect(isLiveStripeOnPreview('sk_test_x')).toBe(false);
  });

  it('is false in production', () => {
    vi.stubEnv('IS_PREVIEW_DEPLOY', undefined);

    expect(isLiveStripeOnPreview('sk_live_x')).toBe(false);
  });
});
