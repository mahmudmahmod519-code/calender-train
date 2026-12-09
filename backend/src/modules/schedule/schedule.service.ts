import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';

export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED',
  CANCELLED = 'CANCELLED',
}

const DAYS_ORDER: string[] = ['SATURDAY', 'MONDAY', 'WEDNESDAY', 'FRIDAY'];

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
      'SELECT id FROM "TrainingSchedule" WHERE "dayOfWeek" = $1',
      [dayOfWeek],
    );

    if (!existing) {
      return this.db.findOne(
        `INSERT INTO "TrainingSchedule" ("dayOfWeek", time, "isActive", status, notes, "updatedBy")
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          dayOfWeek,
          new Date(dto.time).toISOString(),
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
        new Date(dto.time).toISOString(),
        dto.isActive ?? true,
        dto.status ?? ScheduleStatus.SCHEDULED,
        dto.notes ?? null,
        dto.updatedBy ?? null,
      ],
    );
  }

  async cancelSchedule(dayOfWeek: string, updatedBy?: string) {
    return this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, ScheduleStatus.CANCELLED, updatedBy ?? null],
    );
  }

  async activateSchedule(dayOfWeek: string, updatedBy?: string) {
    return this.db.findOne(
      `UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`,
      [dayOfWeek, ScheduleStatus.SCHEDULED, updatedBy ?? null],
    );
  }
}
