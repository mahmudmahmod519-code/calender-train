-- Fresh-setup schema for the training management system (Cloudflare Workers + Neon).
-- Mirrors the tables the API reads/writes. Run once against an empty database.

CREATE TABLE IF NOT EXISTS "AdminUser" (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email       TEXT NOT NULL UNIQUE,
  name        TEXT,
  password    TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "AdminUser_email_idx" ON "AdminUser" (email);

CREATE TABLE IF NOT EXISTS "TrainingSchedule" (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "dayOfWeek"    TEXT NOT NULL UNIQUE
                 CHECK ("dayOfWeek" IN ('SATURDAY','MONDAY','WEDNESDAY','FRIDAY')),
  time           TIMESTAMPTZ NOT NULL,
  "isActive"     BOOLEAN NOT NULL DEFAULT true,
  status         TEXT NOT NULL DEFAULT 'SCHEDULED'
                 CHECK (status IN ('SCHEDULED','CANCELLED')),
  "cancelledScope" TEXT NOT NULL DEFAULT 'NONE'
                 CHECK ("cancelledScope" IN ('NONE','ALL','SENIOR','JUNIOR')),
  notes          TEXT,
  "updatedBy"    TEXT,
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT now(),
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "TrainingSchedule_day_idx" ON "TrainingSchedule" ("dayOfWeek");

CREATE TABLE IF NOT EXISTS "SubscriptionPayment" (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "playerName" TEXT NOT NULL,
  "daysCount" INTEGER NOT NULL,
  price       NUMERIC(10,2) NOT NULL,
  "paidAt"    TIMESTAMPTZ NOT NULL,
  notes       TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "SubscriptionPayment_created_idx" ON "SubscriptionPayment" ("createdAt");
CREATE INDEX IF NOT EXISTS "SubscriptionPayment_player_idx" ON "SubscriptionPayment" ("playerName");