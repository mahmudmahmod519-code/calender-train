import {
  IsString,
  IsInt,
  IsPositive,
  IsDateString,
  IsOptional,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionDto {
  @IsString()
  playerName: string;

  @IsInt()
  @IsPositive()
  daysCount: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsDateString()
  paidAt: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
