"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Box, Tooltip } from "@mui/material";
import { CheckCircle as CheckInIcon, Cancel as CancelIcon, ReportProblem as NoShowIcon } from "@mui/icons-material";
import { DataTable, StatusPill, IconButton, ConfirmDialog, useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioBooking } from "@fitflix/api-client";
import { formatDateTime } from "@/lib/utils/formatters";
import { isWithinCheckInWindow } from "@/lib/utils/dateHelpers";

function getStatusType(status: string): "active" | "success" | "warning" | "error" | "neutral" {
  switch (status) {
    case "CONFIRMED": return "success";
    case "PENDING_APPROVAL": return "warning";
    case "CANCELLED_BY_USER":
    case "CANCELLED_BY_STUDIO": return "error";
    case "NO_SHOW": return "error";
    case "COMPLETED": return "neutral";
    default: return "neutral";
  }
}

interface BookingManagementTableProps {
  bookings: StudioBooking[];
}

export function BookingManagementTable({ bookings }: BookingManagementTableProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [noShowId, setNoShowId] = useState<string | null>(null);

  const checkInMutation = useMutation({
    mutationFn: (id: string) => api.studioManagement.checkInBooking(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "bookings"] }); showToast({ message: "Checked in successfully", type: "success" }); },
    onError: (error: Error) => { showToast({ message: error.message || "Check-in failed", type: "error" }); },
  });

  const noShowMutation = useMutation({
    mutationFn: (id: string) => api.studioManagement.markNoShow(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "bookings"] }); showToast({ message: "Marked as no-show", type: "success" }); setNoShowId(null); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to mark no-show", type: "error" }); setNoShowId(null); },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => api.studioManagement.cancelBooking(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "bookings"] }); showToast({ message: "Booking cancelled", type: "success" }); setCancelId(null); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to cancel", type: "error" }); setCancelId(null); },
  });

  const isActionable = (status: string) => status === "CONFIRMED" || status === "PENDING_APPROVAL";

  const columns = [
    { id: "consumer", label: "Customer", render: (row: StudioBooking) => `${row.consumer.firstName} ${row.consumer.lastName}` },
    { id: "class", label: "Class", render: (row: StudioBooking) => row.classSlot.classType.name },
    { id: "dateTime", label: "Date & Time", render: (row: StudioBooking) => formatDateTime(row.classSlot.startTime) },
    { id: "location", label: "Location", render: (row: StudioBooking) => row.classSlot.location.name },
    { id: "credits", label: "Credits", render: (row: StudioBooking) => row.creditsCost },
    { id: "status", label: "Status", render: (row: StudioBooking) => <StatusPill label={row.status.replace(/_/g, " ")} status={getStatusType(row.status)} /> },
    { id: "checkedIn", label: "Checked In", render: (row: StudioBooking) => row.checkedInAt ? "Yes" : "No" },
    {
      id: "actions", label: "Actions", render: (row: StudioBooking) => (
        <Box sx={{ display: "flex", gap: 0.5 }}>
          {isActionable(row.status) && !row.checkedInAt && (
            <Tooltip title={isWithinCheckInWindow(row.classSlot.startTime) ? "Check in" : "Outside check-in window"}>
              <span>
                <IconButton size="small" color="success" disabled={!isWithinCheckInWindow(row.classSlot.startTime)} onClick={() => checkInMutation.mutate(row.id)}>
                  <CheckInIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          )}
          {isActionable(row.status) && (
            <Tooltip title="Mark no-show"><IconButton size="small" color="warning" onClick={() => setNoShowId(row.id)}><NoShowIcon fontSize="small" /></IconButton></Tooltip>
          )}
          {isActionable(row.status) && (
            <Tooltip title="Cancel booking"><IconButton size="small" color="error" onClick={() => setCancelId(row.id)}><CancelIcon fontSize="small" /></IconButton></Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <>
      <DataTable rows={bookings} columns={columns} rowKey="id" />
      <ConfirmDialog open={!!cancelId} onClose={() => setCancelId(null)} onConfirm={() => cancelId && cancelMutation.mutate(cancelId)} title="Cancel Booking" description="Are you sure you want to cancel this booking? The customer will receive a full refund." variant="danger" confirmLabel="Cancel Booking" />
      <ConfirmDialog open={!!noShowId} onClose={() => setNoShowId(null)} onConfirm={() => noShowId && noShowMutation.mutate(noShowId)} title="Mark as No-Show" description="Are you sure you want to mark this booking as a no-show? This action cannot be undone." variant="danger" confirmLabel="Mark No-Show" />
    </>
  );
}
