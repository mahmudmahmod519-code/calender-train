import { PoolClient, QueryResult } from 'pg';
import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
export declare class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private pool;
    constructor();
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    query(text: string, params?: any[]): Promise<QueryResult>;
    getClient(): Promise<PoolClient>;
    findOne(text: string, params?: any[]): Promise<any>;
    findMany(text: string, params?: any[]): Promise<any[]>;
}
