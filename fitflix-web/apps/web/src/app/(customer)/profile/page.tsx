"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import { Typography } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { ProfileForm } from "@/components/customer/profile/ProfileForm";

export default function ProfilePage() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: () => api.users.getMe(),
  });

  return (
    <PageContainer maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Profile Settings
      </Typography>

      {isLoading ? (
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
      ) : (
        <ProfileForm userData={userData} />
      )}
    </PageContainer>
  );
}
