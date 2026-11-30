/**
 * Check if a date is in the future
 */
export function isUpcoming(date: Date | string): boolean {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.getTime() > Date.now();
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Date | string): boolean {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.getTime() < Date.now();
}

/**
 * Check if a class can be cancelled for free based on the cancellation window
 */
export function canCancelFree(
  classStartTime: Date | string,
  freeWindowHours: number
): boolean {
  const startTime = typeof classStartTime === "string" ? new Date(classStartTime) : classStartTime;
  const now = new Date();
  const hoursUntilClass = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursUntilClass > freeWindowHours;
}

/**
 * Calculate refund amount based on cancellation policy
 */
export function calculateRefund(
  classStartTime: Date | string,
  credits: number,
  policy?: {
    freeWindowHours?: number;
    partialWindowHours?: number;
    partialRefundPercent?: number;
  }
): number {
  const {
    freeWindowHours = 12,
    partialWindowHours = 6,
    partialRefundPercent = 50,
  } = policy || {};

  const startTime = typeof classStartTime === "string" ? new Date(classStartTime) : classStartTime;
  const now = new Date();
  const hoursUntilClass = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilClass > freeWindowHours) return credits;
  if (hoursUntilClass > partialWindowHours) return Math.floor((credits * partialRefundPercent) / 100);
  return 0;
}

/**
 * Get hours until a specific date/time
 */
export function getHoursUntil(date: Date | string): number {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  return (d.getTime() - now.getTime()) / (1000 * 60 * 60);
}

/**
 * Check if two dates are on the same day
 */
export function isSameDay(date1: Date | string, date2: Date | string): boolean {
  const d1 = typeof date1 === "string" ? new Date(date1) : date1;
  const d2 = typeof date2 === "string" ? new Date(date2) : date2;
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

/**
 * Check if a date is today
 */
export function isToday(date: Date | string): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if a date is tomorrow
 */
export function isTomorrow(date: Date | string): boolean {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return isSameDay(date, tomorrow);
}

/**
 * Get a human-readable day label (e.g., "Today", "Tomorrow", or the date)
 */
export function getDayLabel(date: Date | string): string {
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";

  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

/**
 * Check if a date is within the check-in window (for studio management)
 */
export function isWithinCheckInWindow(
  classStartTime: Date | string,
  beforeMinutes: number = 30,
  afterMinutes: number = 15
): boolean {
  const startTime = typeof classStartTime === "string" ? new Date(classStartTime) : classStartTime;
  const now = new Date();
  const diffMs = startTime.getTime() - now.getTime();
  const diffMin = diffMs / (1000 * 60);
  return diffMin <= beforeMinutes && diffMin >= -afterMinutes;
}
