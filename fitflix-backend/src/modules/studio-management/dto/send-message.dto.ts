import { IsUUID, IsString, IsNotEmpty, MaxLength } from 'class-validator';

/**
 * Send Message DTO
 * Blueprint Section 6.9: POST /api/v1/studio/messages
 */
export class SendMessageDto {
  @IsUUID()
  @IsNotEmpty()
  bookingId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message!: string;
}
