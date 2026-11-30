"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Typography } from "@mui/material";
import { Button, TextInput, Alert } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { resetPasswordSchema, type ResetPasswordFormData } from "@fitflix/validation";
import { getAuthErrorMessage } from "@/lib/errorMessages";
import { useRouter } from "next/navigation";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const password = watch("password");

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      setFormError(null);
      await api.auth.resetPassword(token, data.password);

      // Redirect to login with success message
      router.push("/login?reset=success");
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    }
  };

  return (
    <Box component="form" method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      {formError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {formError}
        </Alert>
      )}

      <TextInput
        {...register("password")}
        type="password"
        label="New Password"
        autoComplete="new-password"
        autoFocus
        error={!!errors.password}
        helperText={errors.password?.message}
        disabled={isSubmitting}
      />
      <PasswordStrengthIndicator password={password || ""} />

      <TextInput
        {...register("confirmPassword")}
        type="password"
        label="Confirm Password"
        autoComplete="new-password"
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword?.message}
        disabled={isSubmitting}
        sx={{ mt: 2, mb: 1 }}
      />

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 3 }}>
        • At least 8 characters<br />
        • One uppercase letter<br />
        • One number
      </Typography>

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        loading={isSubmitting}
      >
        Reset Password
      </Button>
    </Box>
  );
}
