import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsBoolean,
} from 'class-validator';
import { ScheduleStatus } from '../schedule.service';

export class UpdateScheduleDto {
  @IsDateString()
  time: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(ScheduleStatus)
  status?: ScheduleStatus;

  @IsOptional()
  notes?: string;

  @IsOptional()
  updatedBy?: string;
}
