import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class CreateLocationDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsString()
  @MaxLength(500)
  address!: string;

  @IsString()
  @MaxLength(100)
  city!: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  postalCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  country?: string = 'LT';

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsString()
  timezone?: string = 'Europe/Vilnius';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];
}
