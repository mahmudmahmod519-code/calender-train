import { describe, expect, it, vi } from 'vitest';

const { fake } = vi.hoisted(() => ({
  fake: {
    query: vi.fn(async () => [] as Record<string, unknown>[]),
    findOne: vi.fn(async () => null as Record<string, unknown> | null),
    findMany: vi.fn(async () => [] as Record<string, unknown>[]),
  },
}));

vi.mock('../src/db', () => ({
  dbFromEnv: () => fake,
  createDb: () => fake,
}));

import app from '../src/index';
import { signToken } from '../src/auth';

const env = {
  DATABASE_URL: 'postgres://user:pass@host/db',
  JWT_SECRET: 'test-secret',
  CORS_ORIGINS: '*',
  APP_VERSION: '1.2.3',
  APP_BUILD_NUMBER: '5',
} as never;

describe('GET /schedule', () => {
  it('returns the schedule rows', async () => {
    fake.findMany.mockResolvedValueOnce([
      { id: '1', dayOfWeek: 'SATURDAY', status: 'SCHEDULED' },
    ]);
    const res = await app.request('/schedule', {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toHaveLength(1);
  });
});

describe('GET /app/version', () => {
  it('returns version info from env', async () => {
    const res = await app.request('/app/version', {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ version: '1.2.3', buildNumber: 5 });
  });
});

describe('POST /subscriptions', () => {
  it('creates a subscription (201)', async () => {
    fake.findOne.mockResolvedValueOnce({ id: 'sub-1', playerName: 'أحمد' });
    const res = await app.request(
      '/subscriptions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: 'أحمد',
          daysCount: 10,
          price: 100,
          paidAt: '2026-01-01T18:00:00.000Z',
        }),
      },
      env,
    );
    expect(res.status).toBe(201);
  });

  it('rejects an invalid payload (400)', async () => {
    const res = await app.request(
      '/subscriptions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: '', daysCount: 0, price: -5, paidAt: 'x' }),
      },
      env,
    );
    expect(res.status).toBe(400);
  });
});

describe('protected routes', () => {
  it('returns 401 without a token', async () => {
    const res = await app.request('/subscriptions', {}, env);
    expect(res.status).toBe(401);
  });

  it('returns 200 with a valid token', async () => {
    const token = await signToken('admin-1', 'test-secret', '1h');
    fake.findMany.mockResolvedValueOnce([]);
    const res = await app.request('/subscriptions', {
      headers: { Authorization: `Bearer ${token}` },
    }, env);
    expect(res.status).toBe(200);
  });

  it('returns 401 with a bad token', async () => {
    const res = await app.request('/subscriptions', {
      headers: { Authorization: 'Bearer garbage.token.here' },
    }, env);
    expect(res.status).toBe(401);
  });
});