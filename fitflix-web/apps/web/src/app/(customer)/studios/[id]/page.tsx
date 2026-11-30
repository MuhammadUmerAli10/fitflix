"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Box, Typography } from "@mui/material";
import { Skeleton, Button, PageContainer } from "@fitflix/ui";
import { useRouter } from "next/navigation";
import { StudioDetailHeader } from "@/components/customer/studios/StudioDetailHeader";
import { StudioClassesList } from "@/components/customer/studios/StudioClassesList";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function StudioDetailPage({ params }: PageProps) {
  const router = useRouter();
  const { id } = use(params);

  const { data: studio, isLoading, error } = useQuery({
    queryKey: ["studio", id],
    queryFn: () => api.studios.getById(id),
  });

  if (isLoading) {
    return (
      <PageContainer>
        <Skeleton variant="rectangular" height={40} width={120} sx={{ borderRadius: 1, mb: 3 }} />
        <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2, mb: 3 }} />
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
      </PageContainer>
    );
  }

  if (error || !studio) {
    return (
      <PageContainer>
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h5" color="error" gutterBottom>
            Failed to load studio
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            {error instanceof Error ? error.message : "Studio not found"}
          </Typography>
          <Button variant="outlined" onClick={() => router.push("/classes")}>
            Browse Classes
          </Button>
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.back()}
        sx={{ mb: 3 }}
      >
        Back
      </Button>

      <StudioDetailHeader studio={studio} />

      <Box sx={{ mt: 4 }}>
        <StudioClassesList studio={studio} />
      </Box>
    </PageContainer>
  );
}
