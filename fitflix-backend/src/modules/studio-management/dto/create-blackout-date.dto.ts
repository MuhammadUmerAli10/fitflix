import {
  IsString,
  IsOptional,
  IsDateString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateBlackoutDateDto {
  @IsDateString()
  date!: string; // YYYY-MM-DD

  @IsOptional()
  @IsUUID()
  locationId?: string; // null = all locations

  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
