# training-api — Cloudflare Workers backend

نسخة Cloudflare Workers من الباكند (بديل NestJS). مبنية بـ **Hono** + **Neon serverless**
(بيشتغل بـ HTTP فمتوافق مع Workers) + **jose** للـ JWT + **bcryptjs** للباسوردات.

## الـ routes (نفس عقد الـ API القديم)

| Method | Path | Auth | الوصف |
|---|---|---|---|
| GET | `/schedule` | — | مواعيد التمرين الحالية |
| PUT | `/schedule/:day` | JWT | تحديث وقت/حالة/نطاق يوم |
| PUT | `/schedule/:day/cancel` | JWT | إلغاء (ALL / SENIOR / JUNIOR) |
| PUT | `/schedule/:day/activate` | JWT | إعادة تفعيل |
| POST | `/subscriptions` | — | تسجيل اشتراك لاعب |
| GET | `/subscriptions` | JWT | القائمة (`?player=` للفلترة) |
| GET | `/subscriptions/stats` | JWT | الإجماليات |
| GET | `/subscriptions/export` | JWT | تصدير CSV (`?format=xlsx` نفس البايتات) |
| PUT | `/subscriptions/:id` | JWT | تعديل اشتراك |
| DELETE | `/subscriptions/:id` | JWT | حذف اشتراك |
| POST | `/auth/login` | — | دخول أدمن → `{user, token}` |
| POST | `/auth/register` | — | تسجيل أدمن جديد |
| GET | `/auth/me` | JWT | بيانات المستخدم الحالي |
| GET | `/app/version` | — | فحص تحديث التطبيق |

## الإعداد والتشغيل محليًا

```bash
cd worker
npm install
# أسرار (لا تُلزم بوضعها في الكود):
npx wrangler secret put DATABASE_URL   # رابط Neon
npx wrangler secret put JWT_SECRET     # سر جديد وقوي
npx wrangler dev                       # تشغيل محلي على http://localhost:8787
```

الاختبارات وفحص الأنواع:

```bash
npm test
npm run typecheck
```

## النشر

```bash
npx wrangler deploy
```

يطبع الرابط النهائي مثل: `https://training-api.<subdomain>.workers.dev`.
الـ CI (`.github/workflows/worker-deploy.yml`) ينشر تلقائيًا على كل push لـ `main`
عند توفر السرّين `CLOUDFLARE_API_TOKEN` و`CLOUDFLARE_ACCOUNT_ID`.

## الداتابيز

- الجداول: `AdminUser`, `TrainingSchedule`, `SubscriptionPayment` (نفس الأعمدة القديمة).
- لإعداد قاعدة فاضية: نفّذ `sql/schema.sql` ثم `sql/seed.sql`.
- أول أدمن يتعمل عبر `POST /auth/register` (مفيش seed لكلمة مرور).

## ملاحظات

- `CORS_ORIGINS` في `wrangler.toml` ضيف sourcs اللوحة (GitHub Pages). حط `*` للتجربة فقط.
- تصدير `xlsx` بيرجع نفس CSV بامتداد `.xlsx` (نفس سلوك النسخة القديمة).