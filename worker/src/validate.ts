import { z } from 'zod';

/** Accepts a JSON number or a numeric string and coerces to number. */
const numberLike = z
  .union([z.number(), z.string()])
  .transform((v) => (typeof v === 'string' ? v.trim() : v))
  .transform((v) => Number(v));

const money = numberLike.refine(
  (v) => Number.isFinite(v) && v >= 0 && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6,
  { message: 'price must be a number >= 0 with at most 2 decimals' },
);

const isoDate = z
  .string()
  .min(1)
  .refine((s) => !Number.isNaN(Date.parse(s)), { message: 'paidAt must be an ISO date string' });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  name: z.string().optional(),
});

export const createSubscriptionSchema = z.object({
  playerName: z.string().min(1, 'playerName is required'),
  daysCount: numberLike.refine((v) => Number.isInteger(v) && v > 0, {
    message: 'daysCount must be a positive integer',
  }),
  price: money,
  paidAt: isoDate,
  notes: z.string().nullish(),
});

export const updateSubscriptionSchema = z.object({
  playerName: z.string().min(1).optional(),
  daysCount: numberLike.refine((v) => Number.isInteger(v) && v > 0).optional(),
  price: money.optional(),
  paidAt: isoDate.optional(),
  notes: z.string().nullish(),
});

export const CANCEL_SCOPES = ['ALL', 'SENIOR', 'JUNIOR'] as const;

export const updateScheduleSchema = z.object({
  time: z.string().min(1),
  isActive: z.boolean().optional(),
  status: z.enum(['SCHEDULED', 'CANCELLED']).optional(),
  cancelledScope: z.enum(CANCEL_SCOPES).optional(),
  notes: z.string().nullish(),
  updatedBy: z.string().nullish(),
});

export const cancelScheduleSchema = z.object({
  updatedBy: z.string().nullish(),
  scope: z.enum(CANCEL_SCOPES).optional(),
});

export const activateScheduleSchema = z.object({
  updatedBy: z.string().nullish(),
});

/** First human-readable validation message, or null when valid. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Invalid request';
}