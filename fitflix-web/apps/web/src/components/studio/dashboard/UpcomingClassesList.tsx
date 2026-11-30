"use client";

import { Box, Typography, Stack } from "@mui/material";
import { useRouter } from "next/navigation";
import { Card, EmptyState, LinkButton } from "@fitflix/ui";
import { formatTime } from "@/lib/utils/formatters";
import type { StudioDashboardUpcomingClass } from "@fitflix/api-client";

interface UpcomingClassesListProps {
  classes: StudioDashboardUpcomingClass[];
}

export function UpcomingClassesList({ classes }: UpcomingClassesListProps) {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>Upcoming Classes</Typography>
        {classes.length > 0 && <LinkButton onClick={() => router.push(`/studio/classes?dateFrom=${today}`)}>View All</LinkButton>}
      </Box>

      {classes.length === 0 ? (
        <EmptyState title="No upcoming classes" description="You don't have any classes scheduled yet." />
      ) : (
        <Stack spacing={1.5}>
          {classes.slice(0, 5).map((cls) => (
            <Card key={cls.id} interactive onClick={() => router.push(`/studio/classes/${cls.id}/edit`)}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{cls.className}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatTime(cls.startTime)} - {formatTime(cls.endTime)} | {cls.locationName}
                  </Typography>
                  {cls.instructorName && (
                    <Typography variant="caption" color="text.secondary" display="block">Instructor: {cls.instructorName}</Typography>
                  )}
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{cls.bookedCount}/{cls.capacity}</Typography>
                  <Typography variant="caption" color="text.secondary">{cls.spotsLeft} spots left</Typography>
                </Box>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}
