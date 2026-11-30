"use client";

import { useState } from "react";
import { Box, Typography, Stack } from "@mui/material";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Booking } from "@fitflix/api-client";
import {
  Card,
  Button,
  StatusPill,
  ConfirmDialog,
  useToast,
} from "@fitflix/ui";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import RateReviewIcon from "@mui/icons-material/RateReview";
import { getDayLabel } from "@/lib/utils/dateHelpers";
import { formatTime, formatStatusLabel } from "@/lib/utils/formatters";
import { mapBookingStatus } from "@/lib/utils/bookingHelpers";

interface BookingCardProps {
  booking: Booking;
  showActions?: boolean;
  showReviewAction?: boolean;
}

export function BookingCard({ booking, showActions = true, showReviewAction = false }: BookingCardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const { classSlot } = booking;
  const startTime = new Date(classSlot.startTime);
  const endTime = new Date(classSlot.endTime);

  const cancelMutation = useMutation({
    mutationFn: () => api.bookings.cancel(booking.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["balance"] });
      showToast({ message: "Booking cancelled successfully", type: "success" });
      setCancelDialogOpen(false);
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || "Failed to cancel booking",
        type: "error",
      });
      setCancelDialogOpen(false);
    },
  });

  return (
    <>
      <Card>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            mb: 2,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                mb: 0.5,
              }}
            >
              <CalendarTodayIcon
                sx={{ fontSize: 16, color: "text.secondary" }}
              />
              <Typography variant="body2" color="text.secondary" suppressHydrationWarning>
                {getDayLabel(startTime)}, {formatTime(startTime)} -{" "}
                {formatTime(endTime)}
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {classSlot.classType.name}
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                mb: 0.25,
              }}
            >
              <LocationOnIcon
                sx={{ fontSize: 16, color: "text.secondary" }}
              />
              <Typography variant="body2" color="text.secondary">
                {classSlot.studio.name} · {classSlot.location.city}
              </Typography>
            </Box>
            {classSlot.instructor && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                }}
              >
                <PersonIcon
                  sx={{ fontSize: 16, color: "text.secondary" }}
                />
                <Typography variant="body2" color="text.secondary">
                  {classSlot.instructor.name}
                </Typography>
              </Box>
            )}
          </Box>
          <StatusPill
            status={mapBookingStatus(booking.status)}
            label={formatStatusLabel(booking.status)}
            pulse={booking.status === "CONFIRMED"}
          />
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: showActions ? 2 : 0 }}
        >
          Credits: {booking.creditsCost}
        </Typography>

        {showActions && (
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.push(`/bookings/${booking.id}`)}
            >
              View Details
            </Button>
            {(booking.status === "CONFIRMED" || booking.status === "PENDING_APPROVAL") && (
              <Button
                variant="outlined"
                size="small"
                color="error"
                onClick={() => setCancelDialogOpen(true)}
                loading={cancelMutation.isPending}
              >
                Cancel
              </Button>
            )}
            {booking.status === "COMPLETED" && showReviewAction && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<RateReviewIcon />}
                onClick={() => router.push(`/bookings/${booking.id}`)}
              >
                Leave Review
              </Button>
            )}
          </Stack>
        )}
      </Card>

      <ConfirmDialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        onConfirm={() => cancelMutation.mutate()}
        title="Cancel Booking"
        description="Are you sure you want to cancel this booking? Credits will be refunded based on the cancellation policy."
        variant="danger"
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
      />
    </>
  );
}
