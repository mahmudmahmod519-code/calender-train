import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED',
  CANCELLED = 'CANCELLED',
}

@Injectable()
export class ScheduleService {
  constructor(private db: DatabaseService) {}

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
      'SELECT id, time, "isActive", status, notes FROM "TrainingSchedule" WHERE "dayOfWeek" = $1',
      [dayOfWeek],
    );
    const time = this.toTimestamp(dto.time, existing?.time);

    if (!existing) {
      return this.db.findOne(
        `INSERT INTO "TrainingSchedule" ("dayOfWeek", time, "isActive", status, notes, "updatedBy")
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          dayOfWeek,
          time,
          dto.isActive ?? true,
          dto.status ?? ScheduleStatus.SCHEDULED,
          dto.notes ?? null,
          dto.updatedBy ?? null,
        ],
      );
    }

    return this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET time = $2, "isActive" = $3, status = $4, notes = $5, "updatedBy" = $6, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [
        dayOfWeek,
        time,
        dto.isActive ?? existing.isActive,
        dto.status ?? existing.status,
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

  async cancelSchedule(dayOfWeek: string, updatedBy?: string) {
    const schedule = await this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, ScheduleStatus.CANCELLED, updatedBy ?? null],
    );
    if (!schedule) {
      throw new NotFoundException(`No schedule found for day ${dayOfWeek}`);
    }
    return schedule;
  }

  async activateSchedule(dayOfWeek: string, updatedBy?: string) {
    const schedule = await this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, ScheduleStatus.SCHEDULED, updatedBy ?? null],
    );
    if (!schedule) {
      throw new NotFoundException(`No schedule found for day ${dayOfWeek}`);
    }
    return schedule;
  }
}
