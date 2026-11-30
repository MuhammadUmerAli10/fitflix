"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { ClassFilters } from "@/components/customer/classes/ClassFilters";
import { ClassGrid } from "@/components/customer/classes/ClassGrid";
import { useFilterStore } from "@/store/filterStore";

export default function ClassesPage() {
  const { filters, _hasHydrated } = useFilterStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ["classes", filters],
    queryFn: () => api.classes.list(filters),
    enabled: _hasHydrated,
  });

  const showLoading = !_hasHydrated || isLoading;

  return (
    <PageContainer maxWidth="xl">
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Discover Classes
      </Typography>

      <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", md: "row" } }}>
        {/* Filters Sidebar */}
        <Box sx={{ width: { xs: "100%", md: "280px" }, flexShrink: 0 }}>
          <ClassFilters />
        </Box>

        {/* Classes Grid */}
        <Box sx={{ flex: 1 }}>
          {showLoading ? (
            <Box>
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }, gap: 3 }}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                ))}
              </Box>
            </Box>
          ) : error ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography color="error" gutterBottom>
                Failed to load classes
              </Typography>
              <Typography color="text.secondary">
                {error instanceof Error ? error.message : "An error occurred"}
              </Typography>
            </Box>
          ) : (
            <ClassGrid classes={data?.data || []} pagination={data?.meta.pagination} />
          )}
        </Box>
      </Box>
    </PageContainer>
  );
}
