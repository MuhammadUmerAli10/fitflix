"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { CreditBalanceCard } from "@/components/customer/shared/CreditBalanceCard";
import { UpcomingBookingsList } from "@/components/customer/dashboard/UpcomingBookingsList";

export default function DashboardPage() {
  const { data: userData, isLoading: isLoadingUser } = useQuery({
    queryKey: ["user"],
    queryFn: () => api.users.getMe(),
  });

  const { data: balanceData, isLoading: isLoadingBalance } = useQuery({
    queryKey: ["balance"],
    queryFn: () => api.ledger.getBalance(),
  });

  const { data: upcomingBookingsData, isLoading: isLoadingBookings } = useQuery({
    queryKey: ["bookings", { timeframe: "upcoming" }],
    queryFn: () => api.bookings.getMyBookings({ timeframe: "upcoming" }),
  });

  const firstName = userData?.profile?.firstName || userData?.user?.firstName || "there";

  return (
    <PageContainer>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Welcome back, {firstName}!
      </Typography>

      {/* Credit Balance */}
      <Box sx={{ display: "flex", gap: 3, mb: 4, flexDirection: { xs: "column", md: "row" } }}>
        <Box sx={{ flex: 1 }}>
          {isLoadingBalance ? (
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ) : (
            <CreditBalanceCard balance={balanceData} variant="compact" />
          )}
        </Box>
      </Box>

      {/* Upcoming Bookings */}
      <Box>
        <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 2, mb: 2 }}>
          Upcoming Bookings ({upcomingBookingsData?.data?.length || 0})
        </Typography>
        {isLoadingBookings ? (
          <Box>
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2, mb: 2 }} />
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2, mb: 2 }} />
            <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
          </Box>
        ) : (
          <UpcomingBookingsList bookings={upcomingBookingsData?.data || []} />
        )}
      </Box>
    </PageContainer>
  );
}
