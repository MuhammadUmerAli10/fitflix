import { Type } from 'class-transformer';
import {
  IsOptional,
  IsNumber,
  IsString,
  IsBoolean,
  Min,
  Max,
  IsInt,
} from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto.js';

export class ClassQueryDto extends PaginationDto {
  // Location filters
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  radiusKm?: number = 10;

  @IsOptional()
  @IsString()
  city?: string;

  // Class filters
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  level?: string; // ALL_LEVELS, BEGINNER, INTERMEDIATE, ADVANCED

  @IsOptional()
  @IsString()
  classFormat?: string; // IN_PERSON, VIRTUAL, HYBRID

  // Date/time filters
  @IsOptional()
  @IsString()
  date?: string; // YYYY-MM-DD (single day)

  @IsOptional()
  @IsString()
  dateFrom?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  dateTo?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  timeFrom?: string; // HH:mm

  @IsOptional()
  @IsString()
  timeTo?: string; // HH:mm

  // Credit cost filters
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  creditCostMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  creditCostMax?: number;

  // Availability filter
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  hasAvailability?: boolean;
}
