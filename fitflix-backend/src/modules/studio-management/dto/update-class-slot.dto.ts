import {
  IsString,
  IsOptional,
  IsInt,
  IsEnum,
  IsUUID,
  Min,
} from 'class-validator';

export class UpdateClassSlotDto {
  @IsOptional()
  @IsUUID()
  instructorId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number | null;

  @IsOptional()
  @IsEnum(['SCHEDULED', 'CANCELLED'])
  status?: string;

  @IsOptional()
  @IsString()
  cancellationReason?: string;
}
