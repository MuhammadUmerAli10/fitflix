import {
  IsOptional,
  IsInt,
  IsBoolean,
  IsArray,
  IsString,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class BookingWindowDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  advanceDays?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440) // Max 24 hours
  minimumNoticeMinutes?: number;
}

class CancellationDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(168) // Max 7 days
  freeWindowHours?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  lateCancelRefundPercent?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  noShowPenaltyCredits?: number;
}

class ApprovalDto {
  @IsOptional()
  @IsBoolean()
  autoApproveBookings?: boolean;
}

class TimeRangeDto {
  @IsString()
  start!: string; // HH:mm

  @IsString()
  end!: string; // HH:mm
}

class FitflixAvailabilityDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  daysOfWeek?: number[]; // 0-6, where 0 is Sunday

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TimeRangeDto)
  timeRanges?: TimeRangeDto[];
}

export class UpdateSettingsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => BookingWindowDto)
  bookingWindow?: BookingWindowDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CancellationDto)
  cancellation?: CancellationDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ApprovalDto)
  approval?: ApprovalDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => FitflixAvailabilityDto)
  fitflixAvailability?: FitflixAvailabilityDto;
}
