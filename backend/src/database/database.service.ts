import { Pool, PoolClient, QueryResult } from 'pg';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      host: process.env.PG_HOST ?? 'localhost',
      port: parseInt(process.env.PG_PORT ?? '5432', 10),
      user: process.env.PG_USER ?? 'admin',
      password: process.env.PG_PASSWORD ?? 'admin123',
      database: process.env.PG_DATABASE ?? 'training_db',
    });
  }

  async onModuleInit() {
    // Test connection
    await this.query('SELECT 1');
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  query(text: string, params?: any[]): Promise<QueryResult> {
    console.log('SQL:', text.substring(0, 120), 'PARAMS:', params);
    return this.pool.query(text, params);
  }

  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  // Helper: execute a query and return single row or null
  async findOne(text: string, params?: any[]): Promise<any> {
    const res = await this.pool.query(text, params);
    return res.rows[0] ?? null;
  }

  // Helper: execute a query and return all rows
  async findMany(text: string, params?: any[]): Promise<any[]> {
    const res = await this.pool.query(text, params);
    return res.rows;
  }
}
