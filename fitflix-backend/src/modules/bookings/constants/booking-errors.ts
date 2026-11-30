/**
 * Booking-related error codes
 * Used for consistent error responses across booking operations
 */
export const BOOKING_ERRORS = {
  // Booking creation errors
  CLASS_NOT_FOUND: 'CLASS_NOT_FOUND',
  CLASS_NOT_AVAILABLE: 'CLASS_NOT_AVAILABLE',
  CLASS_FULL: 'CLASS_FULL',
  ALREADY_BOOKED: 'ALREADY_BOOKED',
  TIME_CONFLICT: 'TIME_CONFLICT',
  INSUFFICIENT_CREDITS: 'INSUFFICIENT_CREDITS',
  SAME_STUDIO_LIMIT: 'SAME_STUDIO_LIMIT',
  BOOKING_TOO_FAR: 'BOOKING_TOO_FAR',
  BOOKING_TOO_LATE: 'BOOKING_TOO_LATE',
  BLACKOUT_DATE: 'BLACKOUT_DATE',
  GENDER_RESTRICTED: 'GENDER_RESTRICTED',
  BALANCE_NOT_FOUND: 'BALANCE_NOT_FOUND',

  // Booking operation errors
  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  BOOKING_ALREADY_CANCELLED: 'BOOKING_ALREADY_CANCELLED',
  BOOKING_ALREADY_CHECKED_IN: 'BOOKING_ALREADY_CHECKED_IN',
  BOOKING_NOT_CONFIRMED: 'BOOKING_NOT_CONFIRMED',
  CHECK_IN_TOO_EARLY: 'CHECK_IN_TOO_EARLY',
  CHECK_IN_TOO_LATE: 'CHECK_IN_TOO_LATE',
  CANCELLATION_NOT_ALLOWED: 'CANCELLATION_NOT_ALLOWED',
  CLASS_ALREADY_STARTED: 'CLASS_ALREADY_STARTED',

  // Waitlist errors
  CLASS_NOT_FULL: 'CLASS_NOT_FULL',
  ALREADY_ON_WAITLIST: 'ALREADY_ON_WAITLIST',
  NOT_ON_WAITLIST: 'NOT_ON_WAITLIST',
  WAITLIST_SPOT_EXPIRED: 'WAITLIST_SPOT_EXPIRED',

  // Studio operation errors
  BOOKING_NOT_PENDING: 'BOOKING_NOT_PENDING',
  BOOKING_NOT_FOR_STUDIO: 'BOOKING_NOT_FOR_STUDIO',
} as const;

export type BookingErrorCode = (typeof BOOKING_ERRORS)[keyof typeof BOOKING_ERRORS];

/**
 * Default studio settings for booking policies
 */
export const DEFAULT_STUDIO_SETTINGS = {
  bookingWindow: {
    advanceDays: 7,
    minimumNoticeMinutes: 60,
  },
  cancellation: {
    freeWindowHours: 12,
    lateCancelRefundPercent: 0,
    noShowPenaltyCredits: 0,
  },
  approval: {
    autoApproveBookings: true,
  },
  checkIn: {
    gracePeriodMinutes: 15,
  },
} as const;

/**
 * Waitlist configuration
 */
export const WAITLIST_CONFIG = {
  NOTIFICATION_EXPIRY_MINUTES: 30,
} as const;
