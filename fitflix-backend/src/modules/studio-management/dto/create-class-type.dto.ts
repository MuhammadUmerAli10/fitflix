import {
  IsString,
  IsOptional,
  IsInt,
  IsEnum,
  Min,
  MaxLength,
  IsUrl,
} from 'class-validator';

export class CreateClassTypeDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsString()
  @MaxLength(50)
  category!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  subcategory?: string;

  @IsOptional()
  @IsEnum(['ALL_LEVELS', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
  level?: string = 'ALL_LEVELS';

  @IsInt()
  @Min(1)
  durationMinutes!: number;

  // Note: creditCost is set by admin only, not by studio
  // Default will be set by admin later

  @IsOptional()
  @IsEnum(['NONE', 'FEMALE_ONLY', 'MALE_ONLY'])
  genderRestriction?: string = 'NONE';

  @IsOptional()
  @IsEnum(['IN_PERSON', 'VIRTUAL', 'HYBRID'])
  classFormat?: string = 'IN_PERSON';

  @IsOptional()
  @IsUrl()
  virtualLink?: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}
