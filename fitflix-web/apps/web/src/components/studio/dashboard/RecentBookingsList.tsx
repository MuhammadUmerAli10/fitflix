"use client";

import { Box, Typography, Stack } from "@mui/material";
import { useRouter } from "next/navigation";
import { Card, StatusPill, EmptyState, LinkButton } from "@fitflix/ui";
import { formatTime } from "@/lib/utils/formatters";
import type { StudioDashboardTodayBooking } from "@fitflix/api-client";

function getStatusType(status: string): "active" | "success" | "warning" | "error" | "neutral" {
  switch (status) {
    case "CONFIRMED": return "success";
    case "PENDING_APPROVAL": return "warning";
    case "CANCELLED_BY_USER":
    case "CANCELLED_BY_STUDIO":
    case "NO_SHOW": return "error";
    case "COMPLETED": return "neutral";
    default: return "neutral";
  }
}

interface RecentBookingsListProps {
  bookings: StudioDashboardTodayBooking[];
}

export function RecentBookingsList({ bookings }: RecentBookingsListProps) {
  const router = useRouter();

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>Today&apos;s Bookings</Typography>
        {bookings.length > 0 && <LinkButton onClick={() => router.push("/studio/bookings")}>View All</LinkButton>}
      </Box>

      {bookings.length === 0 ? (
        <EmptyState title="No bookings today" description="Bookings will appear here when customers book your classes." />
      ) : (
        <Stack spacing={1.5}>
          {bookings.slice(0, 5).map((booking) => (
            <Card key={booking.id} interactive onClick={() => router.push("/studio/bookings")}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{booking.consumerName}</Typography>
                  <Typography variant="caption" color="text.secondary">{booking.className} at {formatTime(booking.classStartTime)}</Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <StatusPill label={booking.status.replace(/_/g, " ")} status={getStatusType(booking.status)} />
                  {booking.checkedIn && <StatusPill label="Checked In" status="success" />}
                </Box>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
