"use client";

import { UserRole } from "@fitflix/api-client";
import { ProtectedRoute } from "@fitflix/auth";
import { CustomerAppLayout } from "@/components/layout/CustomerAppLayout";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole={UserRole.CONSUMER}>
      <CustomerAppLayout>{children}</CustomerAppLayout>
    </ProtectedRoute>
  );
}
