import { IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  classSlotId!: string;
}
