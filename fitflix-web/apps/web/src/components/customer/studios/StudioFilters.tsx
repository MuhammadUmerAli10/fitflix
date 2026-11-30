"use client";

import * as React from "react";
import { Box, Typography, TextField, InputAdornment, Stack } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { Card, Button, Chip, ChipSkeletons } from "@fitflix/ui";
import { useStudioFilterStore } from "@/store/studioFilterStore";
import { useFilterOptions } from "@/hooks/useFilterOptions";

export function StudioFilters() {
  const { filters, setFilter, resetFilters } = useStudioFilterStore();
  const [searchInput, setSearchInput] = React.useState(filters.search || "");
  const debounceRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const { data: filterOptions, isLoading } = useFilterOptions();

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setFilter("search", value || undefined); }, 300);
  };

  React.useEffect(() => { return () => clearTimeout(debounceRef.current); }, []);

  const handleCategoryToggle = (category: string) => {
    setFilter("category", filters.category === category ? undefined : category);
  };

  const activeCount = (filters.category ? 1 : 0) + (filters.city ? 1 : 0) + (filters.search ? 1 : 0);

  return (
    <Card>
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Filters {activeCount > 0 && `(${activeCount})`}</Typography>
          <Button size="small" variant="text" onClick={resetFilters}>Reset</Button>
        </Box>
        <TextField size="small" fullWidth placeholder="Search studios..." value={searchInput} onChange={(e) => handleSearchChange(e.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} sx={{ mb: 2 }} />
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Category</Typography>
          {isLoading ? <ChipSkeletons count={5} /> : (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {filterOptions?.categories.map(({ value }) => (
                <Chip key={value} label={value} onClick={() => handleCategoryToggle(value)} color={filters.category === value ? "primary" : "default"} variant={filters.category === value ? "filled" : "outlined"} size="small" />
              ))}
            </Stack>
          )}
        </Box>
        <Box>
          <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>City</Typography>
          <TextField size="small" fullWidth placeholder="City name" value={filters.city || ""} onChange={(e) => setFilter("city", e.target.value || undefined)} />
        </Box>
      </Box>
    </Card>
  );
}
