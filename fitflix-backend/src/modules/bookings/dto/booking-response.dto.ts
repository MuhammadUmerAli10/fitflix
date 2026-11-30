import type { BookingStatus, CheckInMethod } from '@prisma/client';

/**
 * Basic class slot info included in booking responses
 */
export interface ClassSlotInfo {
  id: string;
  startTime: Date;
  endTime: Date;
  classType: {
    id: string;
    name: string;
    category: string;
    durationMinutes: number;
    creditCost: number;
  };
  studio: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  location: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
  instructor: {
    id: string;
    name: string;
    photoUrl: string | null;
  } | null;
}

/**
 * Standard booking response
 */
export interface BookingResponseDto {
  id: string;
  status: BookingStatus;
  creditsCost: number;
  checkedInAt: Date | null;
  checkInMethod: CheckInMethod | null;
  cancelledAt: Date | null;
  cancellationReason: string | null;
  createdAt: Date;
  classSlot: ClassSlotInfo;
}

/**
 * Detailed booking response
 */
export interface BookingDetailResponseDto extends BookingResponseDto {
  canCancel: boolean;
}

/**
 * Cancellation response with refund info
 */
export interface CancellationResponseDto {
  booking: BookingResponseDto;
  refund: {
    amount: number;
  };
}

/**
 * Studio-side booking response (includes consumer info)
 */
export interface StudioBookingResponseDto extends BookingResponseDto {
  consumer: {
    id: string;
    firstName: string;
    lastName: string;
    profilePhotoUrl: string | null;
  };
}
