'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

type Props = { eventId: string; slug: string };

export function QrCodePreview({ eventId, slug }: Props) {
  const t = useTranslations('EventDetail');
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl: string | null = null;

    fetch(`/api/events/${eventId}/qr?format=png`, { credentials: 'include' })
      .then((r) => {
        // Without this check, an error response's JSON body would be shown as a broken image.
        if (!r.ok) {
          throw new Error(`QR code request failed: ${r.status}`);
        }
        return r.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {
        setFailed(true);
      });

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [eventId]);

  if (failed) {
    return (
      <p
        className="flex size-[200px] items-center justify-center rounded-lg border border-border p-4 text-center text-sm text-muted-foreground"
        role="alert"
      >
        {t('qr_code_error')}
      </p>
    );
  }

  if (!src) {
    return (
      <div
        className="size-[200px] animate-pulse rounded-lg bg-muted"
        aria-label={t('qr_code_loading')}
        role="img"
      />
    );
  }

  return (
    <img
      src={src}
      alt={t('qr_code_alt', { slug })}
      width={200}
      height={200}
      className="rounded-lg border border-border"
    />
  );
}
