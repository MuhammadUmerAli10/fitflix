"use client";

import { Box, Typography } from "@mui/material";
import { Button, EmptyState, Pagination } from "@fitflix/ui";
import { ClassCard } from "./ClassCard";
import { useFilterStore } from "@/store/filterStore";
import type { ClassSlotResponse, PaginationMeta } from "@fitflix/api-client";

interface ClassGridProps {
  classes: ClassSlotResponse[];
  pagination?: PaginationMeta;
}

export function ClassGrid({ classes, pagination }: ClassGridProps) {
  const { filters, setFilter, resetFilters } = useFilterStore();

  if (!classes || classes.length === 0) {
    return (
      <EmptyState
        title="No classes found"
        description="Try adjusting your filters to see more results."
        action={<Button variant="outlined" onClick={resetFilters}>Reset Filters</Button>}
      />
    );
  }

  const handlePageChange = (_event: React.ChangeEvent<unknown>, newPage: number) => {
    setFilter("page", newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Box>
      {pagination && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Showing {classes.length} of {pagination.totalItems} classes
        </Typography>
      )}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 3, mb: 4 }}>
        {classes.map((classData) => (
          <ClassCard key={classData.id} classData={classData} />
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
