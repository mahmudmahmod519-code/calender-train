import { Hono } from 'hono';
import { dbFromEnv } from '../db';
import { requireAuth } from '../middleware';
import {
  cancelScheduleSchema,
  activateScheduleSchema,
  updateScheduleSchema,
  firstIssue,
  CANCEL_SCOPES,
} from '../validate';
import type { Env } from '../types';

const ORDER_BY =
  'ORDER BY CASE "dayOfWeek" WHEN \'SATURDAY\' THEN 1 WHEN \'MONDAY\' THEN 2 WHEN \'WEDNESDAY\' THEN 3 WHEN \'FRIDAY\' THEN 4 END';

/** Turns a time of day ("18:30") into a timestamp keeping the stored date. */
function toTimestamp(time: string, existingTime?: unknown): string {
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    const base = existingTime ? new Date(existingTime as string) : new Date();
    const [hours, minutes] = time.split(':').map(Number);
    base.setHours(hours, minutes, 0, 0);
    return base.toISOString();
  }
  const parsed = new Date(time);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Invalid time. Use HH:MM or an ISO date string.');
  }
  return parsed.toISOString();
}

export const scheduleRoutes = new Hono<Env>();

// Public: current schedule for players.
scheduleRoutes.get('/', async (c) => {
  const db = dbFromEnv(c.env);
  const rows = await db.findMany(`SELECT * FROM "TrainingSchedule" ${ORDER_BY}`);
  return c.json(rows);
});

// Admin: upsert a day's time / status / scope.
scheduleRoutes.put('/:day', requireAuth, async (c) => {
  const day = c.req.param('day');
  const body = await c.req.json().catch(() => ({}));
  const parsed = updateScheduleSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const dto = parsed.data;

  const db = dbFromEnv(c.env);
  const existing = await db.findOne(
    'SELECT id, time, "isActive", status, "cancelledScope", notes FROM "TrainingSchedule" WHERE "dayOfWeek" = $1',
    [day],
  );

  let time: string;
  try {
    time = toTimestamp(dto.time, existing?.time);
  } catch (e) {
    return c.json({ error: (e as Error).message }, 400);
  }

  let nextScope: string =
    dto.cancelledScope ??
    (existing?.cancelledScope as string | undefined) ??
    (existing?.status === 'CANCELLED' ? 'ALL' : 'NONE');
  let nextStatus: string =
    dto.status ?? (existing?.status as string | undefined) ?? 'SCHEDULED';

  if (dto.cancelledScope) {
    nextStatus = dto.cancelledScope === 'ALL' ? 'CANCELLED' : 'SCHEDULED';
  } else if (dto.status === 'CANCELLED') {
    nextScope = 'ALL';
  } else if (dto.status === 'SCHEDULED') {
    nextScope = 'NONE';
  }

  if (!existing) {
    const row = await db.findOne(
      `INSERT INTO "TrainingSchedule" ("dayOfWeek", time, "isActive", status, "cancelledScope", notes, "updatedBy")
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [day, time, dto.isActive ?? true, nextStatus, nextScope, dto.notes ?? null, dto.updatedBy ?? null],
    );
    return c.json(row);
  }

  const row = await db.findOne(
    `UPDATE "TrainingSchedule"
     SET time = $2, "isActive" = $3, status = $4, "cancelledScope" = $5, notes = $6, "updatedBy" = $7, "updatedAt" = now()
     WHERE "dayOfWeek" = $1
     RETURNING *`,
    [day, time, dto.isActive ?? existing.isActive, nextStatus, nextScope, dto.notes ?? existing.notes ?? null, dto.updatedBy ?? null],
  );
  return c.json(row);
});

// Admin: cancel a day (all / senior / junior).
scheduleRoutes.put('/:day/cancel', requireAuth, async (c) => {
  const day = c.req.param('day');
  const body = await c.req.json().catch(() => ({}));
  const parsed = cancelScheduleSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const scope = String(parsed.data.scope ?? 'ALL').toUpperCase();
  if (!CANCEL_SCOPES.includes(scope as (typeof CANCEL_SCOPES)[number])) {
    return c.json({ error: `Invalid cancel scope: ${scope}` }, 400);
  }
  const status = scope === 'ALL' ? 'CANCELLED' : 'SCHEDULED';

  const db = dbFromEnv(c.env);
  const row = await db.findOne(
    `UPDATE "TrainingSchedule"
     SET status = $2, "cancelledScope" = $3, "updatedBy" = $4, "updatedAt" = now()
     WHERE "dayOfWeek" = $1
     RETURNING *`,
    [day, status, scope, parsed.data.updatedBy ?? null],
  );
  if (!row) return c.json({ error: `No schedule found for day ${day}` }, 404);
  return c.json(row);
});

// Admin: reactivate a day.
scheduleRoutes.put('/:day/activate', requireAuth, async (c) => {
  const day = c.req.param('day');
  const body = await c.req.json().catch(() => ({}));
  const parsed = activateScheduleSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);

  const db = dbFromEnv(c.env);
  const row = await db.findOne(
    `UPDATE "TrainingSchedule"
     SET status = $2, "cancelledScope" = $3, "updatedBy" = $4, "updatedAt" = now()
     WHERE "dayOfWeek" = $1
     RETURNING *`,
    [day, 'SCHEDULED', 'NONE', parsed.data.updatedBy ?? null],
  );
  if (!row) return c.json({ error: `No schedule found for day ${day}` }, 404);
  return c.json(row);
});