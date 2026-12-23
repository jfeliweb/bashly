'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { BashlyLogo } from '@/components/BashlyLogo';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';

const ForgotPasswordPage = () => {
  const t = useTranslations('ForgotPassword');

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
      <ForgotPasswordForm />
    </div>
  );
};

export default ForgotPasswordPage;
