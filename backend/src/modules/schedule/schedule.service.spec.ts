import { describe, it, expect, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CancelledScope, ScheduleService, ScheduleStatus } from './schedule.service';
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
      ['MONDAY', ScheduleStatus.CANCELLED, CancelledScope.ALL, 'admin'],
    );
  });

  it('cancels a schedule for SENIOR team only without cancelling the whole day', async () => {
    const db = createDbMock();
    const updated = {
      dayOfWeek: 'MONDAY',
      status: ScheduleStatus.SCHEDULED,
      cancelledScope: CancelledScope.SENIOR,
    };
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(updated);

    const service = new ScheduleService(db);

    await expect(
      service.cancelSchedule('MONDAY', 'admin', CancelledScope.SENIOR),
    ).resolves.toEqual(updated);
    expect(db.findOne).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE "TrainingSchedule"'),
      ['MONDAY', ScheduleStatus.SCHEDULED, CancelledScope.SENIOR, 'admin'],
    );
  });

  it('cancels a schedule for JUNIOR team only without cancelling the whole day', async () => {
    const db = createDbMock();
    const updated = {
      dayOfWeek: 'WEDNESDAY',
      status: ScheduleStatus.SCHEDULED,
      cancelledScope: CancelledScope.JUNIOR,
    };
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValue(updated);

    const service = new ScheduleService(db);

    await expect(
      service.cancelSchedule('WEDNESDAY', 'admin', CancelledScope.JUNIOR),
    ).resolves.toEqual(updated);
    expect(db.findOne).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE "TrainingSchedule"'),
      ['WEDNESDAY', ScheduleStatus.SCHEDULED, CancelledScope.JUNIOR, 'admin'],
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
      ['FRIDAY', ScheduleStatus.SCHEDULED, CancelledScope.NONE, null],
    );
  });

  it('updates the time and keeps the existing status and notes', async () => {
    const db = createDbMock();
    const existing = {
      id: 's1',
      time: '2026-12-12T18:30:00.000Z',
      isActive: true,
      status: ScheduleStatus.CANCELLED,
      notes: 'old note',
    };
    const updated = { ...existing, time: '2026-12-12T19:45:00.000Z' };
    (db.findOne as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(updated);

    const service = new ScheduleService(db);
    const result = await service.updateSchedule('SATURDAY', { time: '19:45' });
    const expectedTime = new Date(existing.time);
    expectedTime.setHours(19, 45, 0, 0);

    expect(result).toEqual(updated);
    expect(db.findOne).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('UPDATE "TrainingSchedule"'),
      [
        'SATURDAY',
        expectedTime.toISOString(),
        true,
        ScheduleStatus.CANCELLED,
        CancelledScope.ALL,
        'old note',
        null,
      ],
    );
  });

  it('creates a schedule row when the day does not exist yet', async () => {
    const db = createDbMock();
    const created = {
      id: 's2',
      dayOfWeek: 'MONDAY',
      time: '2026-12-21T18:00:00.000Z',
    };
    (db.findOne as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(created);

    const service = new ScheduleService(db);
    const result = await service.updateSchedule('MONDAY', {
      time: '2026-12-21T18:00:00.000Z',
      notes: 'new note',
    });

    expect(result).toEqual(created);
    expect(db.findOne).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('INSERT INTO "TrainingSchedule"'),
      [
        'MONDAY',
        '2026-12-21T18:00:00.000Z',
        true,
        ScheduleStatus.SCHEDULED,
        CancelledScope.NONE,
        'new note',
        null,
      ],
    );
  });

  it('rejects an invalid time value', async () => {
    const db = createDbMock();
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      id: 's1',
      time: '2026-12-12T18:30:00.000Z',
      isActive: true,
      status: ScheduleStatus.SCHEDULED,
      notes: null,
    });

    const service = new ScheduleService(db);

    await expect(
      service.updateSchedule('SATURDAY', { time: 'not-a-time' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when cancelling a missing day', async () => {
    const db = createDbMock();
    (db.findOne as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);

    const service = new ScheduleService(db);

    await expect(service.cancelSchedule('FRIDAY')).rejects.toThrow(
      NotFoundException,
    );
  });
});
