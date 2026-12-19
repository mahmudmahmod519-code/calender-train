import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { SubscriptionsService } from './subscriptions.service';
import { DatabaseService } from '../../database/database.service';

describe('SubscriptionsService', () => {
  let service: SubscriptionsService;
  let db: {
    findOne: ReturnType<typeof vi.fn>;
    findMany: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    db = {
      findOne: vi.fn(),
      findMany: vi.fn(),
    };
    service = new SubscriptionsService(db as unknown as DatabaseService);
  });

  it('creates a subscription payment', async () => {
    const created = {
      id: 'sub-1',
      playerName: 'Ahmed',
      daysCount: 12,
      price: 300,
    };
    db.findOne.mockResolvedValueOnce(created);

    const result = await service.create({
      playerName: 'Ahmed',
      daysCount: 12,
      price: 300,
      paidAt: '2026-12-16T10:00:00.000Z',
    });

    expect(result).toEqual(created);
    expect(db.findOne).toHaveBeenCalledTimes(1);
  });

  it('throws BadRequestException for negative price', async () => {
    await expect(
      service.create({
        playerName: 'Ahmed',
        daysCount: 12,
        price: -50,
        paidAt: '2026-12-16T10:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('returns parsed stats', async () => {
    db.findOne.mockResolvedValueOnce({
      total_records: '5',
      total_revenue: '1500.50',
    });

    const stats = await service.getStats();

    expect(stats).toEqual({
      totalRecords: 5,
      totalRevenue: 1500.5,
    });
  });

  it('updates only the provided subscription fields', async () => {
    const updated = {
      id: 'sub-1',
      playerName: 'Ahmed',
      daysCount: 20,
      price: '450.00',
      paidAt: '2026-12-20T10:00:00.000Z',
      notes: 'renewed',
    };
    db.findOne
      .mockResolvedValueOnce({ id: 'sub-1' })
      .mockResolvedValueOnce(updated);

    const result = await service.update('sub-1', { daysCount: 20 });

    expect(result).toEqual(updated);
    expect(db.findOne).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('UPDATE "SubscriptionPayment"'),
      [20, 'sub-1'],
    );
  });

  it('throws NotFoundException when updating an unknown subscription', async () => {
    db.findOne.mockResolvedValueOnce(null);

    await expect(service.update('missing', { price: 10 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('deletes a subscription', async () => {
    db.findOne.mockResolvedValueOnce({ id: 'sub-1' });

    await expect(service.remove('sub-1')).resolves.toEqual({
      deleted: true,
      id: 'sub-1',
    });
  });

  it('throws NotFoundException when deleting an unknown subscription', async () => {
    db.findOne.mockResolvedValueOnce(null);

    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
  });
});
