import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { scheduleRoutes } from './routes/schedule';
import { subscriptionRoutes } from './routes/subscriptions';
import { authRoutes } from './routes/auth';
import { versionRoutes } from './routes/version';
import type { Env } from './types';

const app = new Hono<Env>();

// CORS: allow the configured origins (admin GitHub Pages, local dev, ...).
app.use(
  '*',
  cors({
    origin: (origin: string, c: Context<Env>) => {
      const configured = (c.env.CORS_ORIGINS ?? '*')
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      if (configured.includes('*')) return '*';
      if (origin && configured.includes(origin)) return origin;
      // No Origin header (native mobile app / curl) -> allow.
      return origin ? configured[0] ?? '' : '*';
    },
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  }),
);

app.route('/schedule', scheduleRoutes);
app.route('/subscriptions', subscriptionRoutes);
app.route('/auth', authRoutes);
app.route('/app/version', versionRoutes);

app.get('/', (c) => c.json({ ok: true, service: 'training-api' }));

app.onError((err, c) => {
  console.error('[training-api] unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

export default app;