import { Hono } from 'hono';
import { dbFromEnv } from '../db';
import { requireAuth } from '../middleware';
import {
  createSubscriptionSchema,
  updateSubscriptionSchema,
  firstIssue,
} from '../validate';
import { buildCsv, EXPORT_HEADERS } from '../csv';
import type { Env } from '../types';

export const subscriptionRoutes = new Hono<Env>();

// Public: a player submits a subscription.
subscriptionRoutes.post('/', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = createSubscriptionSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const dto = parsed.data;

  const db = dbFromEnv(c.env);
  const row = await db.findOne(
    `INSERT INTO "SubscriptionPayment"
     ("playerName", "daysCount", price, "paidAt", notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [dto.playerName, dto.daysCount, dto.price, new Date(dto.paidAt).toISOString(), dto.notes ?? null],
  );
  return c.json(row, 201);
});

// Admin: list (optionally filtered by player).
subscriptionRoutes.get('/', requireAuth, async (c) => {
  const player = c.req.query('player');
  const db = dbFromEnv(c.env);
  const rows = player
    ? await db.findMany(
        'SELECT * FROM "SubscriptionPayment" WHERE "playerName" = $1 ORDER BY "createdAt" DESC',
        [player],
      )
    : await db.findMany('SELECT * FROM "SubscriptionPayment" ORDER BY "createdAt" DESC');
  return c.json(rows);
});

// Admin: totals.
subscriptionRoutes.get('/stats', requireAuth, async (c) => {
  const db = dbFromEnv(c.env);
  const result = await db.findOne(
    `SELECT COUNT(*) as total_records,
            COALESCE(SUM(price)::text, '0') as total_revenue
     FROM "SubscriptionPayment"`,
  );
  return c.json({
    totalRecords: parseInt(String(result?.total_records ?? '0'), 10),
    totalRevenue: parseFloat(String(result?.total_revenue ?? '0')),
  });
});

// Admin: export CSV (format=xlsx serves the same bytes with an .xlsx name).
subscriptionRoutes.get('/export', requireAuth, async (c) => {
  const format = c.req.query('format') === 'xlsx' ? 'xlsx' : 'csv';
  const db = dbFromEnv(c.env);
  const data = await db.findMany('SELECT * FROM "SubscriptionPayment" ORDER BY "createdAt" DESC');

  const rows = data.map((item, index) => [
    index + 1,
    item.playerName,
    item.daysCount,
    item.price,
    item.paidAt ? new Date(item.paidAt as string).toISOString() : '',
    item.notes ?? '',
    item.createdAt ? new Date(item.createdAt as string).toISOString() : '',
  ]);
  const csv = buildCsv(EXPORT_HEADERS, rows);
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      'Content-Type': format === 'xlsx' ? 'application/octet-stream' : 'text/csv',
      'Content-Disposition': `attachment; filename="subscriptions-${stamp}.${format}"`,
    },
  });
});

// Admin: update a subscription.
subscriptionRoutes.put('/:id', requireAuth, async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));
  const parsed = updateSubscriptionSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const dto = parsed.data;

  const db = dbFromEnv(c.env);
  const existing = await db.findOne('SELECT id FROM "SubscriptionPayment" WHERE id = $1', [id]);
  if (!existing) return c.json({ error: 'Subscription not found' }, 404);

  const sets: string[] = [];
  const values: unknown[] = [];
  const set = (column: string, value: unknown) => {
    values.push(value);
    sets.push(`"${column}" = $${values.length}`);
  };

  if (dto.playerName !== undefined) set('playerName', dto.playerName);
  if (dto.daysCount !== undefined) set('daysCount', dto.daysCount);
  if (dto.price !== undefined) set('price', dto.price);
  if (dto.paidAt !== undefined) set('paidAt', new Date(dto.paidAt).toISOString());
  if (dto.notes !== undefined) set('notes', dto.notes);

  if (!sets.length) {
    const row = await db.findOne('SELECT * FROM "SubscriptionPayment" WHERE id = $1', [id]);
    return c.json(row);
  }

  values.push(id);
  const row = await db.findOne(
    `UPDATE "SubscriptionPayment"
     SET ${sets.join(', ')}
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );
  return c.json(row);
});

// Admin: delete a subscription.
subscriptionRoutes.delete('/:id', requireAuth, async (c) => {
  const id = c.req.param('id');
  const db = dbFromEnv(c.env);
  const deleted = await db.findOne(
    'DELETE FROM "SubscriptionPayment" WHERE id = $1 RETURNING id',
    [id],
  );
  if (!deleted) return c.json({ error: 'Subscription not found' }, 404);
  return c.json({ deleted: true, id: deleted.id });
});