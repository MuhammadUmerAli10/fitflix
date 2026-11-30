import {
  IsString,
  IsOptional,
  IsInt,
  IsEnum,
  IsBoolean,
  Min,
  MaxLength,
  IsUrl,
} from 'class-validator';

export class UpdateClassTypeDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  subcategory?: string;

  @IsOptional()
  @IsEnum(['ALL_LEVELS', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
  level?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  durationMinutes?: number;

  // Note: creditCost cannot be updated by studio - only by admin

  @IsOptional()
  @IsEnum(['NONE', 'FEMALE_ONLY', 'MALE_ONLY'])
  genderRestriction?: string;

  @IsOptional()
  @IsEnum(['IN_PERSON', 'VIRTUAL', 'HYBRID'])
  classFormat?: string;

  @IsOptional()
  @IsUrl()
  virtualLink?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
