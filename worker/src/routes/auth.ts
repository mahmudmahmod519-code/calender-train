import { Hono } from 'hono';
import { dbFromEnv } from '../db';
import { requireAuth } from '../middleware';
import { comparePassword, hashPassword, signToken } from '../auth';
import { loginSchema, registerSchema, firstIssue } from '../validate';
import type { Env } from '../types';

export const authRoutes = new Hono<Env>();

function tokenFor(userId: string, secret?: string, expiresIn?: string): Promise<string> {
  return signToken(userId, secret ?? 'dev-secret', expiresIn ?? '7d');
}

authRoutes.post('/login', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const { email, password } = parsed.data;

  const db = dbFromEnv(c.env);
  const user = await db.findOne(
    'SELECT id, email, name, password FROM "AdminUser" WHERE email = $1',
    [email],
  );
  if (!user) return c.json({ error: 'Invalid credentials' }, 401);

  const ok = await comparePassword(password, String(user.password));
  if (!ok) return c.json({ error: 'Invalid credentials' }, 401);

  const { password: _pw, ...safe } = user;
  return c.json({
    user: safe,
    token: await tokenFor(String(user.id), c.env.JWT_SECRET, c.env.JWT_EXPIRES_IN),
  });
});

authRoutes.post('/register', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: firstIssue(parsed.error) }, 400);
  const { email, password, name } = parsed.data;

  const db = dbFromEnv(c.env);
  const existing = await db.findOne('SELECT id FROM "AdminUser" WHERE email = $1', [email]);
  if (existing) return c.json({ error: 'Email already registered' }, 409);

  const passwordHash = await hashPassword(password);
  const user = await db.findOne(
    `INSERT INTO "AdminUser" (email, name, password)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, "createdAt"`,
    [email, name ?? null, passwordHash],
  );
  return c.json({
    user,
    token: await tokenFor(String(user?.id), c.env.JWT_SECRET, c.env.JWT_EXPIRES_IN),
  });
});

authRoutes.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  const db = dbFromEnv(c.env);
  const row = await db.findOne(
    'SELECT id, email, name, "createdAt" FROM "AdminUser" WHERE id = $1',
    [user.sub],
  );
  if (!row) return c.json({ error: 'User not found' }, 404);
  return c.json(row);
});