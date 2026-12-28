import { describe, expect, it } from 'vitest';
import {
  createSubscriptionSchema,
  loginSchema,
  updateScheduleSchema,
} from '../src/validate';

describe('createSubscriptionSchema', () => {
  const valid = {
    playerName: 'أحمد',
    daysCount: 30,
    price: 250.5,
    paidAt: '2026-01-01T18:00:00.000Z',
  };

  it('accepts a valid payload', () => {
    expect(createSubscriptionSchema.safeParse(valid).success).toBe(true);
  });

  it('coerces numeric strings', () => {
    const parsed = createSubscriptionSchema.safeParse({
      ...valid,
      daysCount: '10',
      price: '99.99',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.daysCount).toBe(10);
      expect(parsed.data.price).toBe(99.99);
    }
  });

  it('rejects a negative price', () => {
    expect(createSubscriptionSchema.safeParse({ ...valid, price: -1 }).success).toBe(false);
  });

  it('rejects a price with more than two decimals', () => {
    expect(createSubscriptionSchema.safeParse({ ...valid, price: 1.234 }).success).toBe(false);
  });

  it('rejects a zero or negative daysCount', () => {
    expect(createSubscriptionSchema.safeParse({ ...valid, daysCount: 0 }).success).toBe(false);
  });

  it('rejects a non-ISO paidAt', () => {
    expect(createSubscriptionSchema.safeParse({ ...valid, paidAt: 'not-a-date' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('requires a valid email and a 4+ char password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'abcd' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'nope', password: 'abcd' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'abc' }).success).toBe(false);
  });
});

describe('updateScheduleSchema', () => {
  it('accepts a HH:MM time', () => {
    expect(updateScheduleSchema.safeParse({ time: '18:30' }).success).toBe(true);
  });
  it('accepts a cancelledScope of SENIOR', () => {
    expect(updateScheduleSchema.safeParse({ time: '18:30', cancelledScope: 'SENIOR' }).success).toBe(true);
  });
  it('rejects an unknown scope', () => {
    expect(updateScheduleSchema.safeParse({ time: '18:30', cancelledScope: 'NOPE' }).success).toBe(false);
  });
});