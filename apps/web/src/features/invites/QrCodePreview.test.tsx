import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import messages from '@/locales/en.json';

import { QrCodePreview } from './QrCodePreview';

function renderPreview() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QrCodePreview eventId="event-1" slug="my-party" />
    </NextIntlClientProvider>,
  );
}

describe('QrCodePreview', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:qr');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the QR code', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('png')));
    renderPreview();

    expect(await screen.findByAltText('QR code for my-party')).toHaveAttribute('src', 'blob:qr');
  });

  it('shows a message instead of a broken image when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 500 })));
    renderPreview();

    expect(await screen.findByRole('alert')).toHaveTextContent('couldn\'t load the QR code');
    expect(screen.queryByAltText('QR code for my-party')).not.toBeInTheDocument();
  });
});
