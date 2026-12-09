import { DatabaseService } from '../../database/database.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
export declare enum ScheduleStatus {
    SCHEDULED = "SCHEDULED",
    CANCELLED = "CANCELLED"
}
export declare class ScheduleService {
    private db;
    constructor(db: DatabaseService);
    getSchedule(): Promise<any[]>;
    getScheduleByDay(dayOfWeek: string): Promise<any>;
    updateSchedule(dayOfWeek: string, dto: UpdateScheduleDto): Promise<any>;
    cancelSchedule(dayOfWeek: string, updatedBy?: string): Promise<any>;
    activateSchedule(dayOfWeek: string, updatedBy?: string): Promise<any>;
}
