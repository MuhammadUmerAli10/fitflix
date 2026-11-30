"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { StudioFilters } from "@/components/customer/studios/StudioFilters";
import { StudioGrid } from "@/components/customer/studios/StudioGrid";
import { useStudioFilterStore } from "@/store/studioFilterStore";

export default function StudiosPage() {
  const { filters } = useStudioFilterStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ["studios", filters],
    queryFn: () => api.studios.list(filters),
  });

  return (
    <PageContainer maxWidth="xl">
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Browse Studios
      </Typography>

      <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", md: "row" } }}>
        <Box sx={{ width: { xs: "100%", md: "280px" }, flexShrink: 0 }}>
          <StudioFilters />
        </Box>

        <Box sx={{ flex: 1 }}>
          {isLoading ? (
            <Box>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    lg: "repeat(3, 1fr)",
                  },
                  gap: 3,
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton
                    key={i}
                    variant="rectangular"
                    height={300}
                    sx={{ borderRadius: 2 }}
                  />
                ))}
              </Box>
            </Box>
          ) : error ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography color="error" gutterBottom>
                Failed to load studios
              </Typography>
              <Typography color="text.secondary">
                {error instanceof Error ? error.message : "An error occurred"}
              </Typography>
            </Box>
          ) : (
            <StudioGrid
              studios={data?.data || []}
              pagination={data?.meta?.pagination}
            />
          )}
        </Box>
      </Box>
    </PageContainer>
  );
}
