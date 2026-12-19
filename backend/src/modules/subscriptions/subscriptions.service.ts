import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(private db: DatabaseService) {}

  async create(dto: CreateSubscriptionDto) {
    const price = Number(dto.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new BadRequestException('Invalid price');
    }

    return this.db.findOne(
      `INSERT INTO "SubscriptionPayment"
       ("playerName", "daysCount", price, "paidAt", notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        dto.playerName,
        dto.daysCount,
        price,
        new Date(dto.paidAt).toISOString(),
        dto.notes ?? null,
      ],
    );
  }

  async findAll() {
    return this.db.findMany(
      'SELECT * FROM "SubscriptionPayment" ORDER BY "createdAt" DESC',
    );
  }

  async findByPlayer(playerName: string) {
    return this.db.findMany(
      'SELECT * FROM "SubscriptionPayment" WHERE "playerName" = $1 ORDER BY "createdAt" DESC',
      [playerName],
    );
  }

  async update(id: string, dto: UpdateSubscriptionDto) {
    const existing = await this.db.findOne(
      'SELECT id FROM "SubscriptionPayment" WHERE id = $1',
      [id],
    );
    if (!existing) {
      throw new NotFoundException('Subscription not found');
    }

    const sets: string[] = [];
    const values: any[] = [];
    const set = (column: string, value: any) => {
      values.push(value);
      sets.push(`"${column}" = $${values.length}`);
    };

    if (dto.playerName !== undefined) set('playerName', dto.playerName);
    if (dto.daysCount !== undefined) set('daysCount', dto.daysCount);
    if (dto.price !== undefined) {
      const price = Number(dto.price);
      if (!Number.isFinite(price) || price < 0) {
        throw new BadRequestException('Invalid price');
      }
      set('price', price);
    }
    if (dto.paidAt !== undefined) {
      set('paidAt', new Date(dto.paidAt).toISOString());
    }
    if (dto.notes !== undefined) set('notes', dto.notes);

    if (!sets.length) {
      return this.db.findOne(
        'SELECT * FROM "SubscriptionPayment" WHERE id = $1',
        [id],
      );
    }

    values.push(id);
    return this.db.findOne(
      `UPDATE "SubscriptionPayment"
       SET ${sets.join(', ')}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );
  }

  async remove(id: string) {
    const deleted = await this.db.findOne(
      'DELETE FROM "SubscriptionPayment" WHERE id = $1 RETURNING id',
      [id],
    );
    if (!deleted) {
      throw new NotFoundException('Subscription not found');
    }
    return { deleted: true, id: deleted.id };
  }

  async getStats() {
    const result = await this.db.findOne(
      `SELECT COUNT(*) as total_records,
              COALESCE(SUM(price)::text, '0') as total_revenue
       FROM "SubscriptionPayment"`,
    );
    return {
      totalRecords: parseInt(result.total_records, 10),
      totalRevenue: parseFloat(result.total_revenue),
    };
  }
}
