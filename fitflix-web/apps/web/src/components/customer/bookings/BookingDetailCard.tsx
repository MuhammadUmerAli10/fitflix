"use client";

import { useState } from "react";
import { Box, Typography, Divider, Avatar } from "@mui/material";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Booking } from "@fitflix/api-client";
import {
  Card,
  Button,
  StatusPill,
  ConfirmDialog,
  Alert,
  useToast,
} from "@fitflix/ui";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PersonIcon from "@mui/icons-material/Person";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import CancelIcon from "@mui/icons-material/Cancel";
import { getDayLabel } from "@/lib/utils/dateHelpers";
import { formatTime, formatDuration, formatDateTime, formatStatusLabel } from "@/lib/utils/formatters";
import { InfoRow } from "@/components/customer/shared/InfoRow";
import { mapBookingStatus } from "@/lib/utils/bookingHelpers";

interface CancellationPolicy {
  freeWindowHours: number;
  lateCancelRefundPercent: number;
  canCancelFree: boolean;
  freeCancelDeadline: string;
  estimatedRefund: number;
}

interface BookingWithPolicy extends Booking {
  cancellationPolicy?: CancellationPolicy;
}

interface BookingDetailCardProps {
  booking: BookingWithPolicy;
}

export function BookingDetailCard({ booking }: BookingDetailCardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const { classSlot, cancellationPolicy } = booking;
  const startTime = new Date(classSlot.startTime);
  const endTime = new Date(classSlot.endTime);

  const cancelMutation = useMutation({
    mutationFn: () => api.bookings.cancel(booking.id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["booking", booking.id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["balance"] });

      const { refund } = data;
      let message = "Booking cancelled successfully.";
      if (refund.type === "full") {
        message += ` Full refund: ${refund.amount} credits.`;
      } else if (refund.type === "partial") {
        message += ` Partial refund: ${refund.amount} credits.`;
      } else {
        message += " No credits refunded.";
      }

      showToast({ message, type: "success" });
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

  const canCancel = booking.status === "CONFIRMED" || booking.status === "PENDING_APPROVAL";

  return (
    <>
      <Card>
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {classSlot.classType.name}
            </Typography>
            <StatusPill
              status={mapBookingStatus(booking.status)}
              label={formatStatusLabel(booking.status)}
              pulse={booking.status === "CONFIRMED"}
            />
          </Box>

          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 3, mb: 3 }}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 2, cursor: "pointer" }}
              onClick={() => router.push(`/studios/${classSlot.studio.slug}`)}
            >
              <Avatar
                src={classSlot.studio.logoUrl || undefined}
                alt={classSlot.studio.name}
                sx={{ width: 48, height: 48 }}
              >
                {classSlot.studio.name[0]}
              </Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Studio
                </Typography>
                <Typography variant="body1" fontWeight="medium" color="primary">
                  {classSlot.studio.name}
                </Typography>
              </Box>
            </Box>

            {classSlot.instructor && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar
                  src={classSlot.instructor.photoUrl || undefined}
                  alt={classSlot.instructor.name}
                  sx={{ width: 48, height: 48 }}
                >
                  {classSlot.instructor.name[0]}
                </Avatar>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Instructor
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {classSlot.instructor.name}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <InfoRow
              icon={<CalendarTodayIcon />}
              label="Date"
              value={getDayLabel(startTime) + ", " + startTime.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            />
            <InfoRow
              icon={<AccessTimeIcon />}
              label="Time"
              value={`${formatTime(startTime)} - ${formatTime(endTime)} (${formatDuration(classSlot.classType.durationMinutes)})`}
            />
            <InfoRow
              icon={<LocationOnIcon />}
              label="Location"
              value={
                <>
                  <Typography variant="body2">{classSlot.location.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {classSlot.location.address}, {classSlot.location.city}
                  </Typography>
                </>
              }
            />
            <InfoRow
              icon={<AttachMoneyIcon />}
              label="Credits"
              value={`${booking.creditsCost} credits`}
            />
            <InfoRow
              icon={<EventAvailableIcon />}
              label="Booked On"
              value={formatDateTime(booking.createdAt)}
            />

            {booking.checkedInAt && (
              <InfoRow
                icon={<EventAvailableIcon />}
                label="Checked In"
                value={`${formatDateTime(booking.checkedInAt)} (${booking.checkInMethod?.replace(/_/g, " ")})`}
              />
            )}

            {booking.cancelledAt && (
              <InfoRow
                icon={<CancelIcon />}
                label="Cancelled"
                value={
                  <>
                    <Typography variant="body2" suppressHydrationWarning>{formatDateTime(booking.cancelledAt)}</Typography>
                    {booking.cancellationReason && (
                      <Typography variant="body2" color="text.secondary">
                        Reason: {booking.cancellationReason}
                      </Typography>
                    )}
                  </>
                }
              />
            )}
          </Box>

          {canCancel && cancellationPolicy && (
            <Box sx={{ mt: 3 }}>
              <Alert
                severity={cancellationPolicy.canCancelFree ? "info" : "warning"}
                title="Cancellation Policy"
              >
                {cancellationPolicy.canCancelFree
                  ? `Free cancellation until ${formatDateTime(cancellationPolicy.freeCancelDeadline)}.`
                  : `Late cancellation. You will receive a ${cancellationPolicy.estimatedRefund} credit refund (${cancellationPolicy.lateCancelRefundPercent}%).`}
              </Alert>
            </Box>
          )}

          {canCancel && (
            <Box sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                color="error"
                onClick={() => setCancelDialogOpen(true)}
                loading={cancelMutation.isPending}
              >
                Cancel Booking
              </Button>
            </Box>
          )}
        </Box>
      </Card>

      <ConfirmDialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
        onConfirm={() => { if (!cancelMutation.isPending) cancelMutation.mutate(); }}
        title="Cancel Booking"
        description={
          cancellationPolicy?.canCancelFree
            ? `Are you sure you want to cancel this booking? You will receive a full refund of ${booking.creditsCost} credits.`
            : `Are you sure you want to cancel? This is a late cancellation — you will receive ${cancellationPolicy?.estimatedRefund ?? 0} credits back.`
        }
        variant="danger"
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
      />
    </>
  );
}
