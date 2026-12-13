import { describe, it, expect, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import { ScheduleService, ScheduleStatus } from './schedule.service';
import type { DatabaseService } from '../../database/database.service';

function createDbMock() {
  return {
    findMany: vi.fn(),
    findOne: vi.fn(),
  } as unknown as DatabaseService;
}

describe('ScheduleService', () => {
  it('returns the fixed weekly schedule', async () => {
    const db = createDbMock();
    const rows = [
      { dayOfWeek: 'SATURDAY', status: 'SCHEDULED' },
      { dayOfWeek: 'MONDAY', status: 'SCHEDULED' },
      { dayOfWeek: 'WEDNESDAY', status: 'SCHEDULED' },
      { dayOfWeek: 'FRIDAY', status: 'CANCELLED' },
    ];
    (db.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(rows);

    const service = new ScheduleService(db);

    await expect(service.getSchedule()).resolves.toEqual(rows);
    expect(db.findMany).toHaveBeenCalledOnce();
  });

  it('throws NotFoundException when the day has no schedule', async () => {
    const db = createDbMock();
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    const service = new ScheduleService(db);

    await expect(service.getScheduleByDay('FRIDAY')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('cancels a schedule by setting the CANCELLED status', async () => {
    const db = createDbMock();
    const updated = { dayOfWeek: 'MONDAY', status: ScheduleStatus.CANCELLED };
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(updated);

    const service = new ScheduleService(db);

    await expect(service.cancelSchedule('MONDAY', 'admin')).resolves.toEqual(
      updated,
    );
    expect(db.findOne).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE "TrainingSchedule"'),
      ['MONDAY', ScheduleStatus.CANCELLED, 'admin'],
    );
  });

  it('reactivates a cancelled schedule', async () => {
    const db = createDbMock();
    const updated = { dayOfWeek: 'FRIDAY', status: ScheduleStatus.SCHEDULED };
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(updated);

    const service = new ScheduleService(db);

    await expect(service.activateSchedule('FRIDAY')).resolves.toEqual(updated);
    expect(db.findOne).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE "TrainingSchedule"'),
      ['FRIDAY', ScheduleStatus.SCHEDULED, null],
    );
  });
});
