import {
  IsEnum,
  IsOptional,
  IsBoolean,
  IsString,
} from 'class-validator';
import { CancelledScope, ScheduleStatus } from '../schedule.service';

export class UpdateScheduleDto {
  // Accepts either a time of day ("18:30") or a full ISO date string.
  @IsString()
  time: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(ScheduleStatus)
  status?: ScheduleStatus;

  @IsOptional()
  @IsEnum(CancelledScope)
  cancelledScope?: CancelledScope;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  updatedBy?: string;
}
