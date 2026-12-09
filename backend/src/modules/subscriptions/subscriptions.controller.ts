import {
  Controller,
  Post,
  Get,
  Query,
  UseGuards,
  Res,
  Req,
} from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';
import { Request as ExpressRequest } from 'express';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private subs: SubscriptionsService) {}

  // Public: player registers subscription
  @Post()
  create(@Req() req: ExpressRequest) {
    const fs = require('fs');
    fs.appendFileSync('/tmp/debug.log', `CONTROLLER: POST /subscriptions body=${JSON.stringify(req.body)}\n`);
    return this.subs.create(req.body as any);
  }

  // Admin: list all subscriptions
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.subs.findAll();
  }

  // Admin: get stats
  @UseGuards(JwtAuthGuard)
  @Get('stats')
  getStats() {
    return this.subs.getStats();
  }

  // Admin: export to CSV/XLSX
  @UseGuards(JwtAuthGuard)
  @Get('export')
  async export(@Res() res: Response, @Query('format') format: 'xlsx' | 'csv' = 'csv') {
    const data = await this.subs.findAll();

    const headers = [
      'No.',
      'Player Name',
      'Days Count',
      'Price',
      'Paid At',
      'Notes',
      'Created At',
    ];

    const rows = data.map((item, index) => [
      index + 1,
      item.playerName,
      item.daysCount,
      item.price,
      item.paidAt.toISOString(),
      item.notes ?? '',
      item.createdAt.toISOString(),
    ]);

    if (format === 'xlsx') {
      // Simple XLSX-like (actually CSV with xlsx extension for compatibility)
      // For real XLSX, use exceljs library
      const csvContent = this.buildCsv(headers, rows);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="subscriptions-${new Date().toISOString().slice(0,10)}.xlsx"`,
      );
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      return res.send(csvContent);
    }

    const csvContent = this.buildCsv(headers, rows);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="subscriptions-${new Date().toISOString().slice(0,10)}.csv"`,
    );
    res.setHeader('Content-Type', 'text/csv');
    return res.send(csvContent);
  }

  private buildCsv(headers: string[], rows: any[][]): string {
    const escape = (val: any) => {
      const s = String(val ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };
    const headerLine = headers.map(escape).join(',');
    const bodyLines = rows.map((row) => row.map(escape).join(',')).join('\n');
    return headerLine + '\n' + bodyLines;
  }
}
