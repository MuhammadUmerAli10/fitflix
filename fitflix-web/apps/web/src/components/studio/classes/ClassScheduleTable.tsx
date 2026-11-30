"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { Edit as EditIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { DataTable, StatusPill, IconButton, Modal, TextInput, Button, useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioClass } from "@fitflix/api-client";
import { formatDateTime } from "@/lib/utils/formatters";
import { useState } from "react";

function getStatusType(status: string): "active" | "success" | "warning" | "error" | "neutral" {
  switch (status) {
    case "SCHEDULED": return "active";
    case "IN_PROGRESS": return "warning";
    case "COMPLETED": return "success";
    case "CANCELLED": return "error";
    default: return "neutral";
  }
}

interface ClassScheduleTableProps {
  classes: StudioClass[];
}

export function ClassScheduleTable({ classes }: ClassScheduleTableProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const deleteMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => api.studioManagement.deleteClass(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studio", "classes"] });
      showToast({ message: "Class cancelled successfully", type: "success" });
      setDeleteId(null);
      setCancelReason("");
    },
    onError: (error: Error) => {
      showToast({ message: error.message || "Failed to cancel class", type: "error" });
    },
  });

  const handleCloseCancel = () => { setDeleteId(null); setCancelReason(""); };
  const handleConfirmCancel = () => { if (deleteId) deleteMutation.mutate({ id: deleteId, reason: cancelReason || undefined }); };

  const columns = [
    { id: "name", label: "Class", render: (row: StudioClass) => row.classType.name },
    { id: "dateTime", label: "Date & Time", render: (row: StudioClass) => formatDateTime(row.startTime) },
    { id: "location", label: "Location", render: (row: StudioClass) => row.location.name },
    { id: "instructor", label: "Instructor", render: (row: StudioClass) => row.instructor?.name ?? "\u2014" },
    { id: "capacity", label: "Capacity", render: (row: StudioClass) => `${row.bookedCount}/${row.capacity}` },
    { id: "status", label: "Status", render: (row: StudioClass) => <StatusPill label={row.status} status={getStatusType(row.status)} /> },
    {
      id: "actions", label: "Actions", render: (row: StudioClass) =>
        row.status === "CANCELLED" ? null : (
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <IconButton size="small" onClick={() => router.push(`/studio/classes/${row.id}/edit`)} aria-label="Edit class"><EditIcon fontSize="small" /></IconButton>
            <IconButton size="small" color="error" onClick={() => setDeleteId(row.id)} aria-label="Cancel class"><DeleteIcon fontSize="small" /></IconButton>
          </Box>
        ),
    },
  ];

  return (
    <>
      <DataTable rows={classes} columns={columns} rowKey="id" />
      <Modal open={!!deleteId} onClose={handleCloseCancel} title="Cancel Class">
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography variant="body2" color="text.secondary">Are you sure you want to cancel this class? All existing bookings will be refunded.</Typography>
          <TextInput label="Cancellation Reason (optional)" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} multiline minRows={2} placeholder="e.g., Instructor unavailable, Studio maintenance" />
          <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
            <Button variant="outlined" onClick={handleCloseCancel} fullWidth>Keep Class</Button>
            <Button variant="contained" color="error" onClick={handleConfirmCancel} fullWidth loading={deleteMutation.isPending}>Cancel Class</Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
}
