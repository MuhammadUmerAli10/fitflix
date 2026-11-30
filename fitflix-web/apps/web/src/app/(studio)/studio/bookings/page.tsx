"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { Skeleton, EmptyState, Pagination, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioBookingFilters } from "@fitflix/api-client";
import { BookingManagementTable } from "@/components/studio/bookings/BookingManagementTable";
import { BookingFilters } from "@/components/studio/bookings/BookingFilters";

export default function BookingsPage() {
  const [filters, setFilters] = useState<StudioBookingFilters>({ page: 1, pageSize: 10 });

  const { data, isLoading } = useQuery({
    queryKey: ["studio", "bookings", filters],
    queryFn: () => api.studioManagement.getBookings(filters),
  });

  const bookings = data?.data ?? [];
  const pagination = data?.meta?.pagination;

  return (
    <PageContainer maxWidth="xl">
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Bookings</Typography>

      <BookingFilters filters={filters} onFilterChange={setFilters} />

      {isLoading ? (
        <Box>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={60} sx={{ borderRadius: 2, mb: 1 }} />
          ))}
        </Box>
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings found" description="Bookings will appear here when customers book your classes." />
      ) : (
        <>
          <BookingManagementTable bookings={bookings} />
          {pagination && pagination.totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination count={pagination.totalPages} page={pagination.page} onChange={(_, page) => setFilters((prev) => ({ ...prev, page }))} />
            </Box>
          )}
        </>
      )}
    </PageContainer>
  );
}
