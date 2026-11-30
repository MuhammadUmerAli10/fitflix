import { IsOptional, IsEnum, IsDateString, IsUUID } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto.js';
import { BookingStatus } from '@prisma/client';

export class BookingQueryDto extends PaginationDto {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @IsEnum(['upcoming', 'past'])
  timeframe?: 'upcoming' | 'past';
}

export class StudioBookingQueryDto extends PaginationDto {
  @IsOptional()
  @IsDateString()
  date?: string; // Single day filter

  @IsOptional()
  @IsDateString()
  dateFrom?: string; // Range start (overrides date if both provided)

  @IsOptional()
  @IsDateString()
  dateTo?: string; // Range end

  @IsOptional()
  @IsUUID()
  classSlotId?: string;

  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
