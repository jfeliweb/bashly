import { NextRequest } from 'next/server';
import QRCode from 'qrcode';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET } from './route';

vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));

vi.mock('@/libs/auth', () => ({
  auth: { api: { getSession: vi.fn() } },
}));

vi.mock('@/libs/DB', () => ({
  db: {
    query: {
      eventRoleTable: { findFirst: vi.fn() },
      eventTable: { findFirst: vi.fn() },
    },
  },
}));

const { auth } = await import('@/libs/auth');
const { db } = await import('@/libs/DB');

const EVENT_ID = '11111111-1111-4111-8111-111111111111';

function getQr(format: string) {
  return GET(
    new NextRequest(`http://localhost:3000/api/events/${EVENT_ID}/qr?format=${format}`),
    { params: Promise.resolve({ eventId: EVENT_ID }) },
  );
}

function mockRole(role: string | null) {
  vi.mocked(db.query.eventRoleTable.findFirst).mockResolvedValue(
    (role ? { role } : undefined) as never,
  );
}

describe('GET /api/events/[eventId]/qr', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubEnv('BETTER_AUTH_URL', 'https://bashly.test');
    vi.mocked(auth.api.getSession).mockResolvedValue({ user: { id: 'user-1' } } as never);
    vi.mocked(db.query.eventTable.findFirst).mockResolvedValue({
      slug: 'my-party',
      paymentStatus: 'free',
    } as never);
    mockRole('owner');
  });

  it.each(['owner', 'co_host'])('gives the %s of an unpaid event a PNG', async (role) => {
    mockRole(role);
    const toBuffer = vi.spyOn(QRCode, 'toBuffer');

    const res = await getQr('png');

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');

    const bytes = new Uint8Array(await res.arrayBuffer());

    expect([...bytes.slice(1, 4)]).toEqual([0x50, 0x4E, 0x47]); // "PNG"
    expect(toBuffer).toHaveBeenCalledWith('https://bashly.test/e/my-party', expect.anything());
  });

  it('gives the owner of an unpaid event an SVG', async () => {
    const res = await getQr('svg');

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/svg+xml');
    expect(await res.text()).toContain('<svg');
  });

  it('still requires sign-in', async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as never);

    expect((await getQr('png')).status).toBe(401);
  });

  it.each(['dj', 'guest', null])('still refuses someone who does not run the event (%s)', async (role) => {
    mockRole(role);

    expect((await getQr('png')).status).toBe(403);
  });
});
