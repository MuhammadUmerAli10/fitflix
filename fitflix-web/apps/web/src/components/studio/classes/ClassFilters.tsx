"use client";

import { Box } from "@mui/material";
import { Select, TextInput } from "@fitflix/ui";
import type { StudioClassFilters } from "@fitflix/api-client";

interface ClassFiltersProps {
  filters: StudioClassFilters;
  onFilterChange: (filters: StudioClassFilters) => void;
}

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function ClassFilters({ filters, onFilterChange }: ClassFiltersProps) {
  return (
    <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
      <TextInput label="From Date" type="date" value={filters.dateFrom || ""} onChange={(e) => onFilterChange({ ...filters, dateFrom: e.target.value || undefined, page: 1 })} InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
      <TextInput label="To Date" type="date" value={filters.dateTo || ""} onChange={(e) => onFilterChange({ ...filters, dateTo: e.target.value || undefined, page: 1 })} InputLabelProps={{ shrink: true }} sx={{ minWidth: 160 }} />
      <Select label="Status" value={filters.status || ""} onChange={(e) => onFilterChange({ ...filters, status: e.target.value || undefined, page: 1 })} options={STATUS_OPTIONS} sx={{ minWidth: 160 }} />
    </Box>
  );
}
