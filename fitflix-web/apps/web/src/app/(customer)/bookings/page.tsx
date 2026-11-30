"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import type { Booking } from "@fitflix/api-client";
import { Typography, Box } from "@mui/material";
import { Tabs, Tab, TabPanel, EmptyState, Skeleton, PageContainer } from "@fitflix/ui";
import { BookingCard } from "@/components/customer/bookings/BookingCard";

export default function BookingsPage() {
  const [activeTab, setActiveTab] = useState(0);

  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ["bookings", { timeframe: "upcoming" }],
    queryFn: () => api.bookings.getMyBookings({ timeframe: "upcoming" }),
    enabled: activeTab === 0,
  });

  const { data: pastData, isLoading: pastLoading } = useQuery({
    queryKey: ["bookings", { timeframe: "past" }],
    queryFn: () => api.bookings.getMyBookings({ timeframe: "past" }),
    enabled: activeTab === 1,
  });

  const { data: cancelledData, isLoading: cancelledLoading } = useQuery({
    queryKey: ["bookings", { status: "CANCELLED_BY_USER" }],
    queryFn: () => api.bookings.getMyBookings({ status: "CANCELLED_BY_USER" }),
    enabled: activeTab === 2,
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const renderBookingsList = (
    bookings: Booking[] | undefined,
    isLoading: boolean,
    emptyMessage: string,
    options?: { showActions?: boolean; showReviewAction?: boolean }
  ) => {
    const { showActions = false, showReviewAction = false } = options || {};

    if (isLoading) {
      return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          ))}
        </Box>
      );
    }

    if (!bookings || bookings.length === 0) {
      return <EmptyState title="No bookings" description={emptyMessage} />;
    }

    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            showActions={showActions}
            showReviewAction={showReviewAction}
          />
        ))}
      </Box>
    );
  };

  return (
    <PageContainer>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        My Bookings
      </Typography>

      <Tabs value={activeTab} onChange={handleTabChange}>
        <Tab label="Upcoming" />
        <Tab label="Past" />
        <Tab label="Cancelled" />
      </Tabs>

      <TabPanel value={activeTab} index={0}>
        {renderBookingsList(
          upcomingData?.data,
          upcomingLoading,
          "You have no upcoming bookings. Browse classes to book your next workout!",
          { showActions: true }
        )}
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        {renderBookingsList(
          pastData?.data,
          pastLoading,
          "You haven't completed any classes yet.",
          { showActions: true, showReviewAction: true }
        )}
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        {renderBookingsList(
          cancelledData?.data,
          cancelledLoading,
          "You have no cancelled bookings.",
          { showActions: true }
        )}
      </TabPanel>
    </PageContainer>
  );
}
