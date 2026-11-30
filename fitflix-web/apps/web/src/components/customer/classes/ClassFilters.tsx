"use client";

import {
  Box,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Stack,
} from "@mui/material";
import { Card, Button, Chip, ChipSkeletons } from "@fitflix/ui";
import { useFilterStore } from "@/store/filterStore";
import { formatEnumLabel } from "@/lib/utils/formatters";
import { useFilterOptions } from "@/hooks/useFilterOptions";

export function ClassFilters() {
  const { filters, setFilter, resetFilters } = useFilterStore();
  const { data: filterOptions, isLoading } = useFilterOptions();

  const toggleArrayFilter = (
    key: "category" | "level" | "classFormat",
    value: string,
  ) => {
    const current = (filters[key] as string[] | undefined) || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setFilter(key, updated.length > 0 ? updated : undefined);
  };

  const activeCount =
    (filters.category?.length ? 1 : 0) +
    (filters.level?.length ? 1 : 0) +
    (filters.classFormat?.length ? 1 : 0) +
    (filters.city ? 1 : 0) +
    (filters.dateFrom || filters.dateTo ? 1 : 0) +
    (filters.hasAvailability ? 1 : 0);

  return (
    <Card>
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Filters {activeCount > 0 && `(${activeCount})`}
          </Typography>
          <Button size="small" variant="text" onClick={resetFilters}>Reset</Button>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Location</Typography>
          <TextField size="small" fullWidth placeholder="City" value={filters.city || ""} onChange={(e) => setFilter("city", e.target.value || undefined)} />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Category</Typography>
          {isLoading ? <ChipSkeletons count={5} /> : (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {filterOptions?.categories.map(({ value }) => (
                <Chip key={value} label={value} onClick={() => toggleArrayFilter("category", value)} color={filters.category?.includes(value) ? "primary" : "default"} variant={filters.category?.includes(value) ? "filled" : "outlined"} size="small" />
              ))}
            </Stack>
          )}
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Level</Typography>
          {isLoading ? <ChipSkeletons count={4} /> : (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {filterOptions?.levels.map(({ value }) => (
                <Chip key={value} label={formatEnumLabel(value)} onClick={() => toggleArrayFilter("level", value)} color={filters.level?.includes(value) ? "primary" : "default"} variant={filters.level?.includes(value) ? "filled" : "outlined"} size="small" />
              ))}
            </Stack>
          )}
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Class Format</Typography>
          {isLoading ? <ChipSkeletons count={3} /> : (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {filterOptions?.classFormats.map(({ value }) => (
                <Chip key={value} label={formatEnumLabel(value)} onClick={() => toggleArrayFilter("classFormat", value)} color={filters.classFormat?.includes(value) ? "primary" : "default"} variant={filters.classFormat?.includes(value) ? "filled" : "outlined"} size="small" />
              ))}
            </Stack>
          )}
        </Box>

        <Box sx={{ mb: 3 }}>
          <FormControlLabel control={<Checkbox size="small" checked={filters.hasAvailability || false} onChange={(e) => setFilter("hasAvailability", e.target.checked ? true : undefined)} />} label={<Typography variant="body2">Available spots only</Typography>} />
        </Box>

        <Box>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Date</Typography>
          <TextField size="small" fullWidth type="date" label="From" InputLabelProps={{ shrink: true }} value={filters.dateFrom || ""} onChange={(e) => setFilter("dateFrom", e.target.value || undefined)} sx={{ mb: 1 }} />
          <TextField size="small" fullWidth type="date" label="To" InputLabelProps={{ shrink: true }} value={filters.dateTo || ""} onChange={(e) => setFilter("dateTo", e.target.value || undefined)} />
        </Box>
      </Box>
    </Card>
  );
}
