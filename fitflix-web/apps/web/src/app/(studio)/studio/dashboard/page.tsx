"use client";

import { useQuery } from "@tanstack/react-query";
import { Typography, Grid, Box } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { DashboardStats } from "@/components/studio/dashboard/DashboardStats";
import { UpcomingClassesList } from "@/components/studio/dashboard/UpcomingClassesList";
import { RecentBookingsList } from "@/components/studio/dashboard/RecentBookingsList";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["studio", "dashboard"],
    queryFn: () => api.studioManagement.getDashboard(),
  });

  if (isLoading) {
    return (
      <PageContainer maxWidth="xl">
        <Skeleton height={40} width={200} sx={{ borderRadius: 2, mb: 3 }} />
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
              <Skeleton height={120} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </Typography>
      </Box>

      <DashboardStats data={data} />

      <Grid container spacing={3} sx={{ mt: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <UpcomingClassesList classes={data?.upcomingClasses || []} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <RecentBookingsList bookings={data?.todayBookings || []} />
        </Grid>
      </Grid>
    </PageContainer>
  );
}
