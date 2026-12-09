import { ScheduleStatus } from '../schedule.service';
export declare class UpdateScheduleDto {
    time: string;
    isActive?: boolean;
    status?: ScheduleStatus;
    notes?: string;
    updatedBy?: string;
}
