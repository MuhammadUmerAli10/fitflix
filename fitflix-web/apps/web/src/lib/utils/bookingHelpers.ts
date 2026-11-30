import type { StatusType } from "@fitflix/ui";

/**
 * Map a booking status string to a StatusPill status type
 */
export function mapBookingStatus(status: string): StatusType {
  switch (status) {
    case "CONFIRMED":
      return "active";
    case "PENDING_APPROVAL":
      return "warning";
    case "COMPLETED":
      return "success";
    case "CANCELLED_BY_USER":
    case "CANCELLED_BY_STUDIO":
    case "NO_SHOW":
      return "error";
    default:
      return "neutral";
  }
}
