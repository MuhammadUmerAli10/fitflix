"use client";

import { UserRole, ApiError } from "@fitflix/api-client";
import { ProtectedRoute } from "@fitflix/auth";
import { StudioAppLayout } from "@/components/layout/StudioAppLayout";
import { PendingApprovalScreen } from "@/components/layout/PendingApprovalScreen";
import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";

function StudioStatusGate({ children }: { children: React.ReactNode }) {
  const { error, isLoading } = useQuery({
    queryKey: ["studio", "status-check"],
    queryFn: () => api.studioManagement.getDashboard(),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.code === "STUDIO_PENDING_APPROVAL" || error.code === "STUDIO_SUSPENDED")) {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 60_000,
  });

  if (isLoading) {
    return null;
  }

  if (error instanceof ApiError && error.code === "STUDIO_PENDING_APPROVAL") {
    return <PendingApprovalScreen />;
  }

  if (error instanceof ApiError && error.code === "STUDIO_SUSPENDED") {
    return <PendingApprovalScreen suspended />;
  }

  return <StudioAppLayout>{children}</StudioAppLayout>;
}

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole={UserRole.STUDIO_STAFF}>
      <StudioStatusGate>{children}</StudioStatusGate>
    </ProtectedRoute>
  );
}
