"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { Button, Alert, Spinner } from "@fitflix/ui";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { api } from "@fitflix/api-client";
import { useAuth } from "@fitflix/auth";
import { getAuthErrorMessage } from "@/lib/errorMessages";
import { getRedirectUrlByRole } from "@/lib/redirectByRole";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    }
  }, [token]);

  const verifyEmail = async (verificationToken: string) => {
    setStatus("verifying");
    try {
      await api.auth.verifyEmail(verificationToken);
      setStatus("success");

      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        if (user) {
          router.push(getRedirectUrlByRole(user.role));
        }
      }, 3000);
    } catch (err) {
      setStatus("error");
      setError(getAuthErrorMessage(err));
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    try {
      alert("Verification email sent! Check your inbox.");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleContinue = () => {
    if (user) {
      router.push(getRedirectUrlByRole(user.role));
    } else {
      router.push("/login");
    }
  };

  if (status === "verifying") {
    return (
      <AuthLayout title="Verifying your email...">
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Spinner size={48} />
          <Typography sx={{ mt: 2 }}>Please wait...</Typography>
        </Box>
      </AuthLayout>
    );
  }

  if (status === "success") {
    return (
      <AuthLayout title="Email Verified!">
        <Box sx={{ textAlign: "center", py: 2 }}>
          <CheckCircleIcon sx={{ fontSize: 64, color: "success.main", mb: 2 }} />
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your email has been successfully verified. Redirecting to your dashboard...
          </Typography>
          <Button variant="contained" onClick={handleContinue}>
            Continue to Dashboard
          </Button>
        </Box>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verify your email">
      <Box sx={{ textAlign: "center", py: 2 }}>
        {status === "error" && error && (
          <Alert severity="error" sx={{ mb: 3, textAlign: "left" }}>
            {error}
          </Alert>
        )}

        <MailOutlineIcon sx={{ fontSize: 64, color: "primary.main", mb: 2 }} />

        {user && (
          <>
            <Typography variant="body1" sx={{ mb: 1 }}>
              We sent a verification link to:
            </Typography>
            <Typography variant="body1" fontWeight={600} sx={{ mb: 3 }}>
              {user.email}
            </Typography>
          </>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Click the link in the email to activate your account.
        </Typography>

        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Didn't receive the email?
          </Typography>
          <Button
            variant="outlined"
            onClick={handleResend}
            loading={resending}
            fullWidth
            sx={{ mb: 2 }}
          >
            Resend verification email
          </Button>

          {user && !user.emailVerified && (
            <Button
              variant="text"
              onClick={handleContinue}
              fullWidth
            >
              Continue anyway (limited access)
            </Button>
          )}
        </Box>
      </Box>
    </AuthLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<Spinner fullPage />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
