import {
  BadRequestException,
  Controller,
  Get,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CancelledScope, ScheduleService } from './schedule.service';
import { UpdateScheduleDto } from './dto/update-schedule.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

const VALID_DAYS = ['SATURDAY', 'MONDAY', 'WEDNESDAY', 'FRIDAY'];

function validateDay(day: string): string {
  const upper = day.toUpperCase();
  if (!VALID_DAYS.includes(upper)) {
    throw new BadRequestException(
      `Invalid day: ${day}. Valid days: ${VALID_DAYS.join(', ')}`,
    );
  }
  return upper;
}

@Controller('schedule')
export class ScheduleController {
  constructor(private schedule: ScheduleService) {}

  // Public: for mobile app to fetch current schedule
  @Get()
  getSchedule() {
    return this.schedule.getSchedule();
  }

  // Admin: update schedule for a specific day
  @UseGuards(JwtAuthGuard)
  @Put(':day')
  updateSchedule(
    @Param('day') day: string,
    @Body() dto: UpdateScheduleDto,
  ) {
    return this.schedule.updateSchedule(validateDay(day), dto);
  }

  // Admin: cancel a day (for ALL, SENIOR, or JUNIOR)
  @UseGuards(JwtAuthGuard)
  @Put(':day/cancel')
  cancelSchedule(
    @Param('day') day: string,
    @Body() body?: { updatedBy?: string; scope?: CancelledScope },
  ) {
    return this.schedule.cancelSchedule(
      validateDay(day),
      body?.updatedBy,
      body?.scope ?? CancelledScope.ALL,
    );
  }

  // Admin: activate a day
  @UseGuards(JwtAuthGuard)
  @Put(':day/activate')
  activateSchedule(@Param('day') day: string, @Body() body?: { updatedBy?: string }) {
    return this.schedule.activateSchedule(validateDay(day), body?.updatedBy);
  }
}
