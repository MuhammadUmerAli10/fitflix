"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, Button, PageContainer } from "@fitflix/ui";
import { BookingDetailCard } from "@/components/customer/bookings/BookingDetailCard";
import { useRouter } from "next/navigation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function BookingDetailPage({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { data: booking, isLoading, error } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => api.bookings.getById(id),
  });

  if (isLoading) {
    return (
      <PageContainer maxWidth="md">
        <Skeleton variant="rectangular" height={40} width={160} sx={{ borderRadius: 1, mb: 3 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2, mb: 3 }} />
      </PageContainer>
    );
  }

  if (error || !booking) {
    return (
      <PageContainer maxWidth="md">
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h5" color="error" gutterBottom>
            Failed to load booking
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {error instanceof Error ? error.message : "Booking not found"}
          </Typography>
          <Button variant="outlined" onClick={() => router.push("/bookings")}>
            Back to Bookings
          </Button>
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer maxWidth="md">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push("/bookings")}
        sx={{ mb: 3 }}
      >
        Back to Bookings
      </Button>

      <BookingDetailCard booking={booking} />
    </PageContainer>
  );
}
