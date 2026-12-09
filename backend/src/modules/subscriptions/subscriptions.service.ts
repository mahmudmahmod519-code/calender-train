import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

@Injectable()
export class SubscriptionsService {
  constructor(private db: DatabaseService) {}

  async create(dto: CreateSubscriptionDto) {
    console.log('DTO price raw:', dto.price, 'type:', typeof dto.price);
    const price = parseFloat(dto.price);
    console.log('Parsed price:', price, 'isNaN:', isNaN(price));
    if (isNaN(price) || price < 0) {
      throw new Error('Invalid price');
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
