import { ScheduleService } from './schedule.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
export declare class ScheduleController {
    private schedule;
    constructor(schedule: ScheduleService);
    getSchedule(): Promise<any[]>;
    updateSchedule(day: string, dto: UpdateScheduleDto): Promise<any>;
    cancelSchedule(day: string, body: {
        updatedBy?: string;
    }): Promise<any>;
    activateSchedule(day: string, body: {
        updatedBy?: string;
    }): Promise<any>;
}
