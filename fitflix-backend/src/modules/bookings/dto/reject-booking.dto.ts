import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class RejectBookingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason!: string;
}
