"use client";

import { useQuery } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { api } from "@fitflix/api-client";
import { Skeleton, EmptyState } from "@fitflix/ui";
import { ClassCard } from "@/components/customer/classes/ClassCard";
import type { StudioDetailResponse } from "@fitflix/api-client";

interface StudioClassesListProps {
  studio: StudioDetailResponse;
}

export function StudioClassesList({ studio }: StudioClassesListProps) {
  const city = studio.locations[0]?.city;
  const category = studio.categories[0];

  const { data, isLoading } = useQuery({
    queryKey: ["classes", { studioClasses: studio.id, city, category }],
    queryFn: () =>
      api.classes.list({
        city: city || undefined,
        category: category ? [category] : undefined,
        hasAvailability: true,
        pageSize: 6,
      }),
    enabled: !!city || !!category,
  });

  const studioClasses = data?.data?.filter((cls) => cls.studio.id === studio.id);

  if (isLoading) {
    return (
      <Box>
        <Typography variant="h6" gutterBottom>Upcoming Classes</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={320} sx={{ borderRadius: 2 }} />
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>Upcoming Classes</Typography>
      {!studioClasses || studioClasses.length === 0 ? (
        <EmptyState title="No upcoming classes" description="This studio doesn't have any upcoming classes scheduled right now." />
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
          {studioClasses.map((cls) => (
            <ClassCard key={cls.id} classData={cls} />
          ))}
        </Box>
      )}
    </Box>
  );
}
