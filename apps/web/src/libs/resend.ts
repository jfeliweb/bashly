import type { ReactElement } from 'react';
import { render } from 'react-email';
import { Resend } from 'resend';

import { Env } from './Env';
import { logger } from './Logger';

// Resend SDK singleton (only when API key is configured)
const resend = Env.RESEND_API_KEY ? new Resend(Env.RESEND_API_KEY) : null;

type SendEmailParams = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  from?: string;
  replyTo?: string;
};

/**
 * Send a transactional email via Resend.
 * Uses Bashly's verified "from" address unless overridden.
 * Returns false if Resend is not configured or if sending fails.
 */
export async function sendEmail({
  to,
  subject,
  react,
  from = 'Bashly <noreply@updates.bashly.app>',
  replyTo,
}: SendEmailParams): Promise<boolean> {
  if (!resend) {
    logger.warn({ to, subject }, 'Resend not configured; skipping email send');
    return false;
  }

  try {
    // Render with React Email ourselves rather than passing `react` to Resend: since Resend 5,
    // `@react-email/render` is only an optional peer of the SDK, and we already depend on `react-email`.
    const html = await render(react);

    const { data, error } = await resend.emails.send({
      from,
      to,
      subject,
      html,
      ...(replyTo && { replyTo }),
    });

    if (error) {
      logger.error({ error, to, subject }, 'Failed to send email via Resend');
      return false;
    }

    logger.info({ emailId: data?.id, to, subject }, 'Email sent successfully');
    return true;
  } catch (error) {
    logger.error({ error, to, subject }, 'Exception sending email');
    return false;
  }
}
