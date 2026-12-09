import { DatabaseService } from '../../database/database.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
export declare class SubscriptionsService {
    private db;
    constructor(db: DatabaseService);
    create(dto: CreateSubscriptionDto): Promise<any>;
    findAll(): Promise<any[]>;
    findByPlayer(playerName: string): Promise<any[]>;
    getStats(): Promise<{
        totalRecords: number;
        totalRevenue: number;
    }>;
}
