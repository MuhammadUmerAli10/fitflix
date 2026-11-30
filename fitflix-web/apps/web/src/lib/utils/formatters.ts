/**
 * Format a date to a readable string (e.g., "Feb 15, 2026")
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Format a time to a readable string (e.g., "6:00 PM")
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

/**
 * Format a datetime to a readable string (e.g., "Feb 15, 2026 at 6:00 PM")
 */
export function formatDateTime(date: Date | string): string {
  return `${formatDate(date)} at ${formatTime(date)}`;
}

/**
 * Format credits to a readable string (e.g., "50 credits")
 */
export function formatCredits(credits: number): string {
  return `${credits} ${credits === 1 ? "credit" : "credits"}`;
}

/**
 * Format currency in euros (e.g., "€19.99")
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR" }).format(amount);
}

/**
 * Format currency from cents to euros (e.g., 2000 -> "€20.00")
 */
export function formatCurrencyFromCents(amountCents: number): string {
  return formatCurrency(amountCents / 100);
}

/**
 * Format duration in minutes to readable string (e.g., "1h 30m")
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Convert an UPPER_SNAKE enum value to Title Case (e.g., "ALL_LEVELS" -> "All Levels")
 */
export function formatEnumLabel(value: string): string {
  return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Format a booking status to a readable label (e.g., "CANCELLED_BY_USER" -> "Cancelled By User")
 */
export function formatStatusLabel(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Format relative time (e.g., "2 hours ago", "in 3 days")
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffSec = Math.floor(Math.abs(diffMs) / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  const isPast = diffMs < 0;
  const prefix = isPast ? "" : "in ";
  const suffix = isPast ? " ago" : "";

  if (diffSec < 60) return isPast ? "just now" : "in a moment";
  if (diffMin < 60) return `${prefix}${diffMin} ${diffMin === 1 ? "minute" : "minutes"}${suffix}`;
  if (diffHours < 24) return `${prefix}${diffHours} ${diffHours === 1 ? "hour" : "hours"}${suffix}`;
  return `${prefix}${diffDays} ${diffDays === 1 ? "day" : "days"}${suffix}`;
}
