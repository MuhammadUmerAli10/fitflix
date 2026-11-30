import {
  IsString,
  IsOptional,
  IsArray,
  MaxLength,
  IsUrl,
} from 'class-validator';

export class CreateInstructorDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  bio?: string;

  @IsOptional()
  @IsUrl()
  photoUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specialties?: string[];
}
