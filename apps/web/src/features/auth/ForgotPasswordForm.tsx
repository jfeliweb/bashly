'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import * as Sentry from '@sentry/nextjs';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestPasswordReset } from '@/libs/auth-client';
import { logError, logWarn } from '@/libs/sentryLogger';
import { AppConfig } from '@/utils/AppConfig';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const locale = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setError(null);
    setLoading(true);

    // The emailed link goes through /api/auth/reset-password/<token>, which redirects here
    // with ?token=… (or ?error=INVALID_TOKEN). Keep the visitor's locale (English has no prefix).
    const localePrefix = locale === AppConfig.defaultLocale ? '' : `/${locale}`;

    try {
      const result = await requestPasswordReset({
        email: values.email,
        redirectTo: `${localePrefix}/reset-password`,
      });

      if (result.error) {
        const msg = result.error.message || 'Could not send the reset email';
        logWarn('auth', 'Auth: password reset request failed', {
          emailHash: `${values.email.slice(0, 3)}***`,
          error: msg,
        });
        setError(msg);
      } else {
        // Shown whether or not an account exists, so the form doesn't reveal which emails are registered.
        setEmailSent(true);
      }
    } catch (err) {
      Sentry.captureException(err);
      logError('auth', 'Auth: password reset request error', {
        emailHash: `${values.email.slice(0, 3)}***`,
        error: err instanceof Error ? err.message : 'Unknown',
      });
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground" role="status">
          <p className="font-medium text-foreground">Check your inbox</p>
          <p className="mt-1">
            If an account exists for
            {' '}
            <span className="font-medium text-foreground">
              {form.getValues('email')}
            </span>
            , we sent a link to reset your password. The link expires in 1 hour.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Remembered it?
          {' '}
          <Link href="/sign-in" className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...form.register('email')}
        />
        {form.formState.errors.email && (
          <p className="text-sm text-destructive">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Sending...' : 'Send reset link'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        <Link href="/sign-in" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
