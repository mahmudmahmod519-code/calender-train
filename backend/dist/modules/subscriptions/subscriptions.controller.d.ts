import { SubscriptionsService } from './subscriptions.service';
import { Response } from 'express';
import { Request as ExpressRequest } from 'express';
export declare class SubscriptionsController {
    private subs;
    constructor(subs: SubscriptionsService);
    create(req: ExpressRequest): Promise<any>;
    findAll(): Promise<any[]>;
    getStats(): Promise<{
        totalRecords: number;
        totalRevenue: number;
    }>;
    export(res: Response, format?: 'xlsx' | 'csv'): Promise<Response<any, Record<string, any>>>;
    private buildCsv;
}
