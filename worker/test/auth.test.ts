import { describe, expect, it } from 'vitest';
import { bearerToken, durationToSeconds, signToken, verifyToken } from '../src/auth';

describe('durationToSeconds', () => {
  it('parses common units', () => {
    expect(durationToSeconds('30s')).toBe(30);
    expect(durationToSeconds('5m')).toBe(300);
    expect(durationToSeconds('2h')).toBe(7200);
    expect(durationToSeconds('7d')).toBe(604800);
    expect(durationToSeconds('90')).toBe(90);
  });
});

describe('jwt', () => {
  it('signs and verifies a token round-trip', async () => {
    const token = await signToken('user-1', 'secret', '1h');
    const payload = await verifyToken(token, 'secret');
    expect(payload.sub).toBe('user-1');
  });

  it('rejects a token signed with a different secret', async () => {
    const token = await signToken('user-1', 'secret-a', '1h');
    await expect(verifyToken(token, 'secret-b')).rejects.toThrow();
  });
});

describe('bearerToken', () => {
  it('extracts the token from a bearer header', () => {
    expect(bearerToken('Bearer abc.def.ghi')).toBe('abc.def.ghi');
  });
  it('returns null for missing or wrong scheme', () => {
    expect(bearerToken(undefined)).toBeNull();
    expect(bearerToken('Basic abc')).toBeNull();
    expect(bearerToken('abc')).toBeNull();
  });
});