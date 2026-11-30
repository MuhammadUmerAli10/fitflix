"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Typography, Link as MuiLink } from "@mui/material";
import { Button, TextInput, Alert } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";
import { loginSchema, type LoginFormData } from "@fitflix/validation";
import { getAuthErrorMessage } from "@/lib/errorMessages";
import { getRedirectUrlByRole } from "@/lib/redirectByRole";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const context = searchParams.get("context") ?? undefined;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setFormError(null);
      const user = await login(data.email, data.password, context);

      // Redirect based on role using in-app routes
      router.push(getRedirectUrlByRole(user.role));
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
        {...register("email")}
        type="email"
        label="Email"
        autoComplete="email"
        autoFocus
        error={!!errors.email}
        helperText={errors.email?.message}
        disabled={isSubmitting}
        sx={{ mb: 2 }}
      />

      <TextInput
        {...register("password")}
        type="password"
        label="Password"
        autoComplete="current-password"
        error={!!errors.password}
        helperText={errors.password?.message}
        disabled={isSubmitting}
        sx={{ mb: 1 }}
      />

      <Box sx={{ textAlign: "right", mb: 3 }}>
        <MuiLink component={Link} href="/forgot-password" variant="body2" sx={{ textDecoration: "none" }}>
          Forgot password?
        </MuiLink>
      </Box>

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        loading={isSubmitting}
        sx={{ mb: 2 }}
      >
        Log In
      </Button>

      <Typography variant="body2" align="center" color="text.secondary">
        Don't have an account?{" "}
        <MuiLink component={Link} href="/register" sx={{ fontWeight: 600, textDecoration: "none" }}>
          Sign up
        </MuiLink>
      </Typography>
    </Box>
  );
}
