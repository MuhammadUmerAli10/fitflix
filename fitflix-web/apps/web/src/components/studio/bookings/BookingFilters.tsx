"use client";

import { Box } from "@mui/material";
import { Select, TextInput } from "@fitflix/ui";
import type { StudioBookingFilters } from "@fitflix/api-client";

interface BookingFiltersProps {
  filters: StudioBookingFilters;
  onFilterChange: (filters: StudioBookingFilters) => void;
}

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PENDING_APPROVAL", label: "Pending" },
  { value: "CANCELLED_BY_USER", label: "Cancelled (User)" },
  { value: "CANCELLED_BY_STUDIO", label: "Cancelled (Studio)" },
  { value: "NO_SHOW", label: "No Show" },
  { value: "COMPLETED", label: "Completed" },
];

export function BookingFilters({ filters, onFilterChange }: BookingFiltersProps) {
  return (
    <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
      <TextInput label="From Date" type="date" value={filters.dateFrom || ""} onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value || undefined, page: 1 })} InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
      <TextInput label="To Date" type="date" value={filters.dateTo || ""} onChange={(e) => onFilterChange({ ...filters, dateTo: e.target.value || undefined, page: 1 })} InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
      <Select label="Status" value={filters.status || ""} onChange={(e) => onFilterChange({ ...filters, status: (e.target.value || undefined) as StudioBookingFilters["status"], page: 1 })} options={STATUS_OPTIONS} sx={{ minWidth: 180 }} />
    </Box>
  );
}
