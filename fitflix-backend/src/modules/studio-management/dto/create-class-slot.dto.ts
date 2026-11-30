import { IsOptional, IsInt, IsDateString, IsUUID, Min } from 'class-validator';

export class CreateClassSlotDto {
  @IsUUID()
  classTypeId!: string;

  @IsUUID()
  locationId!: string;

  @IsOptional()
  @IsUUID()
  instructorId?: string;

  @IsDateString()
  startTime!: string; // ISO 8601 format

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number; // null = unlimited
}
