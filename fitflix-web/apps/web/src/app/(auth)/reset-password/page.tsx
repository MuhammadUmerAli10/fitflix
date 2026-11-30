"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Box } from "@mui/material";
import { Alert, Spinner, Button } from "@fitflix/ui";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { getAuthErrorMessage } from "@/lib/errorMessages";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Invalid reset link. Please request a new one.");
      setValidating(false);
      return;
    }

    setTokenValid(true);
    setValidating(false);
  }, [token]);

  if (validating) {
    return (
      <AuthLayout title="Validating...">
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Spinner size={48} />
        </Box>
      </AuthLayout>
    );
  }

  if (!tokenValid || !token) {
    return (
      <AuthLayout title="Invalid Link">
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || "This reset link is invalid or has expired."}
        </Alert>
        <Button variant="contained" href="/forgot-password" fullWidth>
          Request new link
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create new password"
      subtitle="Choose a strong password for your account"
    >
      <ResetPasswordForm token={token} />
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
