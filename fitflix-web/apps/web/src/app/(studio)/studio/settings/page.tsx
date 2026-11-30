"use client";

import { useQuery } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { Skeleton, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { SettingsForm } from "@/components/studio/settings/SettingsForm";

export default function SettingsPage() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ["studio", "settings"],
    queryFn: () => api.studioManagement.getSettings(),
  });

  return (
    <PageContainer>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Studio Settings</Typography>
      {isLoading ? (
        <Box>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={80} sx={{ borderRadius: 2, mb: 2 }} />
          ))}
        </Box>
      ) : settings ? (
        <SettingsForm settings={settings} />
      ) : null}
    </PageContainer>
  );
}
