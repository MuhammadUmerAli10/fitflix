"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Typography } from "@mui/material";
import { Button, TextInput, Alert } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { forgotPasswordSchema, type ForgotPasswordFormData } from "@fitflix/validation";
import { getAuthErrorMessage } from "@/lib/errorMessages";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      setFormError(null);
      await api.auth.forgotPassword(data.email);
      setSubmittedEmail(data.email);
      setSubmitted(true);
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    }
  };

  if (submitted) {
    return (
      <Box sx={{ textAlign: "center", py: 2 }}>
        <CheckCircleIcon sx={{ fontSize: 64, color: "success.main", mb: 2 }} />
        <Typography variant="h6" sx={{ mb: 1 }}>
          Check your email
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          If an account exists for {submittedEmail}, you'll receive a password reset link.
        </Typography>
        <Button variant="contained" href="/login" fullWidth>
          Back to Login
        </Button>
      </Box>
    );
  }

  return (
    <Box component="form" method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter your email and we'll send you a reset link.
      </Typography>

      {formError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      )}

      <TextInput
        {...register("email")}
        type="email"
        label="Email"
        autoComplete="email"
        autoFocus
        error={!!errors.email}
        helperText={errors.email?.message}
        disabled={isSubmitting}
        sx={{ mb: 3 }}
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        loading={isSubmitting}
        sx={{ mb: 2 }}
      >
        Send reset link
      </Button>

      <Button variant="text" href="/login" fullWidth>
        ← Back to login
      </Button>
    </Box>
  );
}
