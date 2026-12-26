import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED',
  CANCELLED = 'CANCELLED',
}

export enum CancelledScope {
  NONE = 'NONE',
  ALL = 'ALL',
  SENIOR = 'SENIOR',
  JUNIOR = 'JUNIOR',
}

const VALID_CANCEL_SCOPES: CancelledScope[] = [
  CancelledScope.ALL,
  CancelledScope.SENIOR,
  CancelledScope.JUNIOR,
];

@Injectable()
export class ScheduleService implements OnModuleInit {
  constructor(private db: DatabaseService) {}

  async onModuleInit() {
    await this.db.query(
      'ALTER TABLE "TrainingSchedule" ADD COLUMN IF NOT EXISTS "cancelledScope" TEXT NOT NULL DEFAULT \'NONE\'',
    );
    await this.db.query(
      'UPDATE "TrainingSchedule" SET "cancelledScope" = \'ALL\' WHERE status = \'CANCELLED\' AND "cancelledScope" = \'NONE\'',
    );
  }

  async getSchedule() {
    return this.db.findMany(
      'SELECT * FROM "TrainingSchedule" ORDER BY CASE "dayOfWeek" WHEN \'SATURDAY\' THEN 1 WHEN \'MONDAY\' THEN 2 WHEN \'WEDNESDAY\' THEN 3 WHEN \'FRIDAY\' THEN 4 END',
    );
  }

  async getScheduleByDay(dayOfWeek: string) {
    const schedule = await this.db.findOne(
      'SELECT * FROM "TrainingSchedule" WHERE "dayOfWeek" = $1',
      [dayOfWeek],
    );
    if (!schedule) {
      throw new NotFoundException(`No schedule found for day ${dayOfWeek}`);
    }
    return schedule;
  }

  async updateSchedule(dayOfWeek: string, dto: UpdateScheduleDto) {
    const existing = await this.db.findOne(
      'SELECT id, time, "isActive", status, "cancelledScope", notes FROM "TrainingSchedule" WHERE "dayOfWeek" = $1',
      [dayOfWeek],
    );
    const time = this.toTimestamp(dto.time, existing?.time);

    let nextScope: CancelledScope =
      dto.cancelledScope ??
      existing?.cancelledScope ??
      (existing?.status === ScheduleStatus.CANCELLED
        ? CancelledScope.ALL
        : CancelledScope.NONE);
    let nextStatus: ScheduleStatus =
      dto.status ?? existing?.status ?? ScheduleStatus.SCHEDULED;

    if (dto.cancelledScope) {
      nextStatus =
        dto.cancelledScope === CancelledScope.ALL
          ? ScheduleStatus.CANCELLED
          : ScheduleStatus.SCHEDULED;
    } else if (dto.status === ScheduleStatus.CANCELLED) {
      nextScope = CancelledScope.ALL;
    } else if (dto.status === ScheduleStatus.SCHEDULED) {
      nextScope = CancelledScope.NONE;
    }

    if (!existing) {
      return this.db.findOne(
        `INSERT INTO "TrainingSchedule" ("dayOfWeek", time, "isActive", status, "cancelledScope", notes, "updatedBy")
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          dayOfWeek,
          time,
          dto.isActive ?? true,
          nextStatus,
          nextScope,
          dto.notes ?? null,
          dto.updatedBy ?? null,
        ],
      );
    }

    return this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET time = $2, "isActive" = $3, status = $4, "cancelledScope" = $5, notes = $6, "updatedBy" = $7, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [
        dayOfWeek,
        time,
        dto.isActive ?? existing.isActive,
        nextStatus,
        nextScope,
        dto.notes ?? existing.notes ?? null,
        dto.updatedBy ?? null,
      ],
    );
  }

  // Turns a time of day ("18:30") into a timestamp, keeping the date of the
  // stored schedule. Full ISO date strings are accepted as-is.
  private toTimestamp(time: string, existingTime?: Date | string): string {
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      const base = existingTime ? new Date(existingTime) : new Date();
      const [hours, minutes] = time.split(':').map(Number);
      base.setHours(hours, minutes, 0, 0);
      return base.toISOString();
    }

    const parsed = new Date(time);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(
        'Invalid time. Use HH:MM or an ISO date string.',
      );
    }
    return parsed.toISOString();
  }

  async cancelSchedule(
    dayOfWeek: string,
    updatedBy?: string,
    scope: CancelledScope = CancelledScope.ALL,
  ) {
    const normalized = String(scope || 'ALL').toUpperCase() as CancelledScope;
    if (!VALID_CANCEL_SCOPES.includes(normalized)) {
      throw new BadRequestException(
        `Invalid cancel scope: ${scope}. Valid scopes: ${VALID_CANCEL_SCOPES.join(', ')}`,
      );
    }

    const status =
      normalized === CancelledScope.ALL
        ? ScheduleStatus.CANCELLED
        : ScheduleStatus.SCHEDULED;

    const schedule = await this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "cancelledScope" = $3, "updatedBy" = $4, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, status, normalized, updatedBy ?? null],
    );
    if (!schedule) {
      throw new NotFoundException(`No schedule found for day ${dayOfWeek}`);
    }
    return schedule;
  }

  async activateSchedule(dayOfWeek: string, updatedBy?: string) {
    const schedule = await this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "cancelledScope" = $3, "updatedBy" = $4, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, ScheduleStatus.SCHEDULED, CancelledScope.NONE, updatedBy ?? null],
    );
    if (!schedule) {
      throw new NotFoundException(`No schedule found for day ${dayOfWeek}`);
    }
    return schedule;
  }
}
