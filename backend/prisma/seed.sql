-- Seed default weekly training schedule (Saturday, Monday, Wednesday, Friday)
INSERT INTO "TrainingSchedule" (id, "dayOfWeek", time, "isActive", status, "updatedAt", "createdAt")
VALUES
  ('seed-sat', 'SATURDAY', '2026-01-01T18:00:00.000Z', true, 'SCHEDULED', NOW(), NOW()),
  ('seed-mon', 'MONDAY', '2026-01-01T18:00:00.000Z', true, 'SCHEDULED', NOW(), NOW()),
  ('seed-wed', 'WEDNESDAY', '2026-01-01T18:00:00.000Z', true, 'SCHEDULED', NOW(), NOW()),
  ('seed-fri', 'FRIDAY', '2026-01-01T18:00:00.000Z', true, 'SCHEDULED', NOW(), NOW())
ON CONFLICT ("dayOfWeek") DO NOTHING;
