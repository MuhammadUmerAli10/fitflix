import { IsOptional, IsString, IsUUID, IsEnum, IsDateString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto.js';

export class ClassSlotQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  date?: string; // YYYY-MM-DD (single day filter)

  @IsOptional()
  @IsDateString()
  dateFrom?: string; // Range start (overrides date if both provided)

  @IsOptional()
  @IsDateString()
  dateTo?: string; // Range end

  @IsOptional()
  @IsUUID()
  locationId?: string;

  @IsOptional()
  @IsUUID()
  instructorId?: string;

  @IsOptional()
  @IsEnum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
  status?: string;
}
