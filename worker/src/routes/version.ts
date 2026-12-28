import { Hono } from 'hono';
import type { Env } from '../types';

export const versionRoutes = new Hono<Env>();

// Public: app version info used by the mobile update check.
versionRoutes.get('/', (c) => {
  return c.json({
    version: c.env.APP_VERSION ?? '1.0.0',
    buildNumber: Number(c.env.APP_BUILD_NUMBER ?? 1),
    forceUpdate: c.env.APP_FORCE_UPDATE === 'true',
    downloadUrl: c.env.APP_DOWNLOAD_URL ?? '',
    message: c.env.APP_UPDATE_MESSAGE ?? 'يتوفر تحديث جديد للتطبيق',
  });
});