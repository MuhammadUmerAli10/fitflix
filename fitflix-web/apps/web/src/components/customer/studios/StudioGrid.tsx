"use client";

import { Box, Typography } from "@mui/material";
import { Button, EmptyState, Pagination } from "@fitflix/ui";
import { StudioGridCard } from "./StudioGridCard";
import { useStudioFilterStore } from "@/store/studioFilterStore";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import type { StudioListItem, PaginationMeta } from "@fitflix/api-client";

interface StudioGridProps {
  studios: StudioListItem[];
  pagination?: PaginationMeta;
}

export function StudioGrid({ studios, pagination }: StudioGridProps) {
  const { setFilter, resetFilters } = useStudioFilterStore();

  if (!studios || studios.length === 0) {
    return (
      <EmptyState icon={<SearchOffIcon />} title="No studios found" description="Try adjusting your filters to see more results." action={<Button variant="outlined" onClick={resetFilters}>Reset Filters</Button>} />
    );
  }

  const handlePageChange = (_event: React.ChangeEvent<unknown>, newPage: number) => {
    setFilter("page", newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Box>
      {pagination && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Showing {studios.length} of {pagination.totalItems} studios</Typography>
      )}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 3, mb: 4 }}>
        {studios.map((studio) => (
          <StudioGridCard key={studio.id} studio={studio} />
        ))}
      </Box>
      {pagination && pagination.totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Pagination count={pagination.totalPages} page={pagination.page} onChange={handlePageChange} />
        </Box>
      )}
    </Box>
  );
}
