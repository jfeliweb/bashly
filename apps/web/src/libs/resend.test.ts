import { createElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { VerificationEmail } from '@/emails/VerificationEmail';

import { sendEmail } from './resend';

// vi.mock calls are hoisted above the imports, so the mock must be created with vi.hoisted.
const { send } = vi.hoisted(() => ({ send: vi.fn() }));

vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

vi.mock('./Env', () => ({ Env: { RESEND_API_KEY: 're_test_key' } }));

vi.mock('./Logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

describe('sendEmail', () => {
  beforeEach(() => {
    send.mockReset();
  });

  it('renders the React email to HTML before handing it to Resend', async () => {
    send.mockResolvedValue({ data: { id: 'email_1' }, error: null });

    const ok = await sendEmail({
      to: 'guest@example.com',
      subject: 'Verify your email',
      react: createElement(VerificationEmail, { url: 'https://bashly.app/verify?token=abc' }),
      replyTo: 'host@example.com',
    });

    expect(ok).toBe(true);
    expect(send).toHaveBeenCalledTimes(1);

    const payload = send.mock.calls[0]![0];

    expect(payload).not.toHaveProperty('react');
    expect(payload).toMatchObject({
      from: 'Bashly <noreply@updates.bashly.app>',
      to: 'guest@example.com',
      subject: 'Verify your email',
      replyTo: 'host@example.com',
    });
    expect(payload.html).toMatch(/^<!DOCTYPE html/);
    expect(payload.html).toContain('https://bashly.app/verify?token=abc');
  });

  it('returns false when Resend reports an error', async () => {
    send.mockResolvedValue({ data: null, error: { name: 'validation_error', message: 'Invalid `to` field' } });

    const ok = await sendEmail({
      to: 'not-an-email',
      subject: 'Hello',
      react: createElement(VerificationEmail, { url: 'https://bashly.app/verify' }),
    });

    expect(ok).toBe(false);
  });
});
