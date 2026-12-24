'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import * as Sentry from '@sentry/nextjs';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { resetPassword } from '@/libs/auth-client';
import { logError, logWarn } from '@/libs/sentryLogger';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine(values => values.password === values.confirmPassword, {
    message: 'Passwords don\'t match',
    path: ['confirmPassword'],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

function InvalidLink() {
  return (
    <div className="space-y-4 text-center">
      <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive" role="alert">
        <p className="font-medium">This reset link is invalid or has expired</p>
        <p className="mt-1">Reset links work once and expire after 1 hour. Request a new one below.</p>
      </div>
      <Link href="/forgot-password" className="font-medium text-primary hover:underline">
        Request a new link
      </Link>
    </div>
  );
}

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  // Better Auth redirects here with ?token=… for a valid link, or ?error=INVALID_TOKEN.
  const token = searchParams.get('token');
  const linkError = searchParams.get('error');

  const [error, setError] = useState<string | null>(null);
  const [tokenRejected, setTokenRejected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (!token || linkError || tokenRejected) {
    return <InvalidLink />;
  }

  const onSubmit = async (values: ResetPasswordValues) => {
    setError(null);
    setLoading(true);

    try {
      const result = await resetPassword({ newPassword: values.password, token });

      if (result.error) {
        logWarn('auth', 'Auth: password reset failed', { error: result.error.message });
        if (result.error.code === 'INVALID_TOKEN') {
          setTokenRejected(true);
        } else {
          setError(result.error.message || 'Could not reset your password');
        }
      } else {
        setDone(true);
      }
    } catch (err) {
      Sentry.captureException(err);
      logError('auth', 'Auth: password reset error', {
        error: err instanceof Error ? err.message : 'Unknown',
      });
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <div className="rounded-md bg-muted p-4 text-sm text-muted-foreground" role="status">
          <p className="font-medium text-foreground">Your password has been reset</p>
          <p className="mt-1">You can now sign in with your new password.</p>
        </div>
        <Link href="/sign-in" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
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
        <Label htmlFor="password">New password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          {...form.register('password')}
        />
        {form.formState.errors.password && (
          <p className="text-sm text-destructive">
            {form.formState.errors.password.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Type it again"
          {...form.register('confirmPassword')}
        />
        {form.formState.errors.confirmPassword && (
          <p className="text-sm text-destructive">
            {form.formState.errors.confirmPassword.message}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Saving...' : 'Reset password'}
      </Button>
    </form>
  );
}
