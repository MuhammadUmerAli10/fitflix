"use client";

import { Grid } from "@mui/material";
import { useRouter } from "next/navigation";
import { CalendarMonth, People, EventAvailable, Star } from "@mui/icons-material";
import { StatCard } from "@fitflix/ui";
import type { StudioDashboardResponse } from "@fitflix/api-client";

interface DashboardStatsProps {
  data?: StudioDashboardResponse;
}

export function DashboardStats({ data }: DashboardStatsProps) {
  const router = useRouter();
  const stats = data?.stats;
  const today = new Date().toISOString().split("T")[0];

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard label="Total Bookings" value={stats?.totalBookings ?? 0} icon={<People />} onClick={() => router.push("/studio/bookings")} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard label="Upcoming Classes" value={data?.upcomingClassesCount ?? 0} icon={<CalendarMonth />} onClick={() => router.push(`/studio/classes?dateFrom=${today}`)} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard label="Completed" value={stats?.completedBookings ?? 0} icon={<EventAvailable />} onClick={() => router.push("/studio/classes?status=COMPLETED")} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <StatCard label="Avg Rating" value={stats?.averageRating ? `${stats.averageRating.toFixed(1)} / 5` : "N/A"} icon={<Star />} />
      </Grid>
    </Grid>
  );
}
