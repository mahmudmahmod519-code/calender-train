import { createMiddleware } from 'hono/factory';
import { bearerToken, verifyToken } from './auth';
import type { Env } from './types';

/** Rejects the request with 401 unless a valid bearer JWT is present. */
export const requireAuth = createMiddleware<Env>(async (c, next) => {
  const token = bearerToken(c.req.header('Authorization'));
  if (!token) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  try {
    const payload = await verifyToken(token, c.env.JWT_SECRET ?? 'dev-secret');
    c.set('user', payload as never);
  } catch {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  await next();
});