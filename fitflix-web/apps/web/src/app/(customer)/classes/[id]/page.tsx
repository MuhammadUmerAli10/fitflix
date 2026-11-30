"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, Button, PageContainer } from "@fitflix/ui";
import { useRouter } from "next/navigation";
import { ClassDetailHeader } from "@/components/customer/classes/ClassDetailHeader";
import { ClassDetailInfo } from "@/components/customer/classes/ClassDetailInfo";
import { BookingConfirmModal } from "@/components/customer/classes/BookingConfirmModal";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ClassDetailPage({ params }: PageProps) {
  const router = useRouter();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const { id } = use(params);

  const { data: classData, isLoading, error } = useQuery({
    queryKey: ["class", id],
    queryFn: () => api.classes.getById(id),
  });

  const { data: balanceData } = useQuery({
    queryKey: ["balance"],
    queryFn: () => api.ledger.getBalance(),
  });

  if (isLoading) {
    return (
      <PageContainer>
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 3 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      </PageContainer>
    );
  }

  if (error || !classData) {
    return (
      <PageContainer>
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h5" color="error" gutterBottom>
            Failed to load class details
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {error instanceof Error ? error.message : "Class not found"}
          </Typography>
          <Button variant="outlined" onClick={() => router.push("/classes")}>
            Back to Classes
          </Button>
        </Box>
      </PageContainer>
    );
  }

  const spotsLeft = classData.spotsLeft ?? 0;
  const isFull = classData.capacity !== null && spotsLeft <= 0;
  const hasInsufficientCredits =
    balanceData && balanceData.credits < classData.classType.creditCost;

  return (
    <PageContainer>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.push("/classes")}
        sx={{ mb: 3 }}
      >
        Back to Classes
      </Button>

      <ClassDetailHeader classData={classData} />

      <Box sx={{ mt: 4 }}>
        <ClassDetailInfo classData={classData} />
      </Box>

      <Box sx={{ mt: 4, display: "flex", gap: 2, alignItems: "center" }}>
        <Button
          variant="contained"
          size="large"
          disabled={isFull}
          onClick={() => setBookingModalOpen(true)}
          sx={{ minWidth: 200 }}
        >
          {isFull ? "Class Full" : "Book Now"}
        </Button>

        {hasInsufficientCredits && (
          <Typography variant="body2" color="error">
            Insufficient credits. You need {classData.classType.creditCost} credits but have{" "}
            {balanceData?.credits}.
          </Typography>
        )}

        {isFull && (
          <Typography variant="body2" color="text.secondary">
            This class is currently full. Check back later for availability.
          </Typography>
        )}
      </Box>

      <BookingConfirmModal
        open={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        classData={classData}
        currentBalance={balanceData?.credits ?? 0}
        cancellationHours={
          (classData as any).studio?.settings?.cancellation?.freeWindowHours
        }
      />
    </PageContainer>
  );
}
