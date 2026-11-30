"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box } from "@mui/material";
import { Spinner } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";
import { AuthLayout } from "@/components/auth/AuthLayout";

export default function LogoutPage() {
  const { logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await logout();
      } catch (error) {
        console.error("Logout error:", error);
      } finally {
        router.push("/login");
      }
    };

    performLogout();
  }, [logout, router]);

  return (
    <AuthLayout title="Logging out...">
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Spinner size={48} />
      </Box>
    </AuthLayout>
  );
}
