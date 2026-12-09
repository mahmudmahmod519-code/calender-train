import {
  IsString,
  IsInt,
  IsPositive,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreateSubscriptionDto {
  @IsString()
  playerName: string;

  @IsInt()
  @IsPositive()
  daysCount: number;

  @IsString()
  price: string;

  @IsDateString()
  paidAt: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
