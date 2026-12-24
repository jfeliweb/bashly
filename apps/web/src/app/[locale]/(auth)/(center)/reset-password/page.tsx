'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Suspense } from 'react';

import { BashlyLogo } from '@/components/BashlyLogo';
import { ResetPasswordForm } from '@/features/auth/ResetPasswordForm';

const ResetPasswordPage = () => {
  const t = useTranslations('ResetPassword');

  return (
    <div className="w-full max-w-md space-y-6 rounded-lg border bg-card p-8 shadow-sm">
      <div className="flex justify-center">
        <Link href="/" aria-label="Bashly home">
          <BashlyLogo className="text-2xl" />
        </Link>
      </div>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold">{t('meta_title')}</h1>
        <p className="text-sm text-muted-foreground">{t('meta_description')}</p>
      </div>
      {/* The form reads ?token= from the URL, which needs a Suspense boundary in Next.js. */}
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
};

export default ResetPasswordPage;
