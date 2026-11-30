"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "@fitflix/api-client";
import type { ClassSlotResponse } from "@fitflix/api-client";
import { Modal, Button, Alert, useToast } from "@fitflix/ui";
import { Box, Typography, Divider } from "@mui/material";
import { useRouter } from "next/navigation";
import { formatDateTime, formatDuration } from "@/lib/utils/formatters";

interface BookingConfirmModalProps {
  open: boolean;
  onClose: () => void;
  classData: ClassSlotResponse;
  currentBalance: number;
  cancellationHours?: number;
}

export function BookingConfirmModal({
  open,
  onClose,
  classData,
  currentBalance,
  cancellationHours = 24,
}: BookingConfirmModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [alreadyBooked, setAlreadyBooked] = useState(false);

  const bookingMutation = useMutation({
    mutationFn: () => api.bookings.create({ classSlotId: classData.id }),
    onSuccess: async (booking) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["balance"] }),
        queryClient.invalidateQueries({ queryKey: ["class", classData.id] }),
      ]);

      const message =
        booking.status === "PENDING_APPROVAL"
          ? "Booking submitted for approval!"
          : "Booking confirmed! See you in class.";

      showToast({ message, type: "success" });
      onClose();
      router.push("/bookings");
    },
    onError: (err: Error) => {
      const errorCode = err instanceof ApiError ? err.code : undefined;
      const errorMessage = err.message;

      switch (errorCode) {
        case "CLASS_FULL":
          setError("This class is now full. Please check back later for availability.");
          break;
        case "INSUFFICIENT_CREDITS":
          setError(`You need ${classData.classType.creditCost} credits but have ${currentBalance}. Please buy more credits or upgrade your subscription.`);
          break;
        case "ALREADY_BOOKED":
          setError("You have already booked this class.");
          setAlreadyBooked(true);
          break;
        case "TIME_CONFLICT":
          setError("You have another booking at this time. Please cancel it first or choose a different class.");
          break;
        case "BOOKING_WINDOW_CLOSED":
          setError("The booking window for this class has closed.");
          break;
        default:
          setError(errorMessage || "Failed to create booking. Please try again.");
      }

      showToast({ message: errorMessage || "Failed to create booking", type: "error" });
    },
  });

  const handleConfirm = () => {
    setError(null);
    bookingMutation.mutate();
  };

  const handleClose = () => {
    setError(null);
    setAlreadyBooked(false);
    onClose();
  };

  const balanceAfter = currentBalance - classData.classType.creditCost;
  const hasInsufficientCredits = balanceAfter < 0;

  return (
    <Modal open={open} onClose={handleClose} title="Confirm Booking">
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box>
          <Typography variant="h6" gutterBottom>{classData.classType.name}</Typography>
          <Typography variant="body2" color="text.secondary">{classData.studio.name}</Typography>
          <Typography variant="body2" color="text.secondary" suppressHydrationWarning>{formatDateTime(classData.startTime)}</Typography>
          <Typography variant="body2" color="text.secondary">Duration: {formatDuration(classData.classType.durationMinutes)}</Typography>
        </Box>

        <Divider />

        <Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2">Current balance:</Typography>
            <Typography variant="body2" fontWeight="medium">{currentBalance} credits</Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="body2">Class cost:</Typography>
            <Typography variant="body2" fontWeight="medium" color="error">-{classData.classType.creditCost} credits</Typography>
          </Box>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2" fontWeight="bold">Balance after:</Typography>
            <Typography variant="body2" fontWeight="bold" color={hasInsufficientCredits ? "error" : "success.main"}>{balanceAfter} credits</Typography>
          </Box>
        </Box>

        <Alert severity="info" title="Cancellation Policy">
          Free cancellation up to {cancellationHours} hours before class starts. Late cancellations may result in partial or no credit refund.
        </Alert>

        {error && <Alert severity="error">{error}</Alert>}

        {hasInsufficientCredits && (
          <Alert severity="warning">You don&apos;t have enough credits. Buy more credits or upgrade your subscription.</Alert>
        )}

        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          {alreadyBooked ? (
            <>
              <Button variant="outlined" onClick={handleClose} fullWidth>Close</Button>
              <Button variant="contained" onClick={() => { onClose(); router.push("/bookings"); }} fullWidth>View My Bookings</Button>
            </>
          ) : (
            <>
              <Button variant="outlined" onClick={handleClose} fullWidth>Cancel</Button>
              <Button variant="contained" onClick={handleConfirm} fullWidth disabled={hasInsufficientCredits} loading={bookingMutation.isPending}>Confirm Booking</Button>
            </>
          )}
        </Box>
      </Box>
    </Modal>
  );
}
