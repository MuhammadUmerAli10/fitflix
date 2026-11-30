"use client";

import { Box } from "@mui/material";
import { useRouter } from "next/navigation";
import { BookingCard } from "@/components/customer/bookings/BookingCard";
import { EmptyState, Button } from "@fitflix/ui";
import type { Booking } from "@fitflix/api-client";

interface UpcomingBookingsListProps {
  bookings: Booking[];
}

export function UpcomingBookingsList({ bookings }: UpcomingBookingsListProps) {
  const router = useRouter();

  if (!bookings || bookings.length === 0) {
    return (
      <EmptyState
        title="No upcoming bookings"
        description="You don't have any upcoming classes booked yet."
        action={<Button variant="contained" onClick={() => router.push("/classes")}>Browse Classes</Button>}
      />
    );
  }

  const displayBookings = bookings.slice(0, 3);

  return (
    <Box>
      {displayBookings.map((booking) => (
        <Box key={booking.id} sx={{ mb: 2 }}>
          <BookingCard booking={booking} />
        </Box>
      ))}
      {bookings.length > 3 && (
        <Button variant="text" fullWidth onClick={() => router.push("/bookings")} sx={{ mt: 2 }}>
          View All Bookings ({bookings.length})
        </Button>
      )}
    </Box>
  );
}
