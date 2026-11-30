"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Typography, Link as MuiLink, FormControlLabel, Checkbox } from "@mui/material";
import { Button, TextInput, Alert } from "@fitflix/ui";
import { useAuth } from "@fitflix/auth";
import { registerSchemaBase } from "@fitflix/validation";
import { getAuthErrorMessage } from "@/lib/errorMessages";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";
import { z } from "zod";

// Extended schema with terms acceptance + confirm password validation
const registerWithTermsSchema = registerSchemaBase
  .extend({
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the terms and conditions",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterWithTermsFormData = z.infer<typeof registerWithTermsSchema>;

export function RegisterForm() {
  const { register: registerUser } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterWithTermsFormData>({
    resolver: zodResolver(registerWithTermsSchema),
    defaultValues: {
      acceptTerms: false,
    },
  });

  const password = watch("password");

  const onSubmit = async (data: RegisterWithTermsFormData) => {
    try {
      setFormError(null);
      const { acceptTerms, confirmPassword, ...registerData } = data;
      await registerUser(registerData);

      // Redirect to email verification page
      router.push("/verify-email");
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

      <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
        <TextInput
          {...register("firstName")}
          label="First Name"
          autoComplete="given-name"
          autoFocus
          error={!!errors.firstName}
          helperText={errors.firstName?.message}
          disabled={isSubmitting}
        />
        <TextInput
          {...register("lastName")}
          label="Last Name"
          autoComplete="family-name"
          error={!!errors.lastName}
          helperText={errors.lastName?.message}
          disabled={isSubmitting}
        />
      </Box>

      <TextInput
        {...register("email")}
        type="email"
        label="Email"
        autoComplete="email"
        error={!!errors.email}
        helperText={errors.email?.message}
        disabled={isSubmitting}
        sx={{ mb: 2 }}
      />

      <Box>
        <TextInput
          {...register("password")}
          type="password"
          label="Password"
          autoComplete="new-password"
          error={!!errors.password}
          helperText={errors.password?.message}
          disabled={isSubmitting}
        />
        <PasswordStrengthIndicator password={password || ""} />
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1, mb: 2 }}>
          • At least 8 characters<br />
          • One uppercase letter<br />
          • One number
        </Typography>
      </Box>

      <TextInput
        {...register("confirmPassword")}
        type="password"
        label="Confirm Password"
        autoComplete="new-password"
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword?.message}
        disabled={isSubmitting}
        sx={{ mb: 2 }}
      />

      <FormControlLabel
        control={
          <Checkbox
            {...register("acceptTerms")}
            disabled={isSubmitting}
          />
        }
        label={
          <Typography variant="body2" color="text.secondary">
            I agree to the{" "}
            <MuiLink href="/terms" target="_blank">Terms of Service</MuiLink>
            {" "}and{" "}
            <MuiLink href="/privacy" target="_blank">Privacy Policy</MuiLink>
          </Typography>
        }
        sx={{ my: 2 }}
      />
      {errors.acceptTerms && (
        <Typography variant="caption" color="error" sx={{ display: "block", mt: -1, mb: 2 }}>
          {errors.acceptTerms.message}
        </Typography>
      )}

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        loading={isSubmitting}
        sx={{ mb: 2 }}
      >
        Sign Up
      </Button>

      <Typography variant="body2" align="center" color="text.secondary">
        Already have an account?{" "}
        <MuiLink component={Link} href="/login" sx={{ fontWeight: 600, textDecoration: "none" }}>
          Log in
        </MuiLink>
      </Typography>
    </Box>
  );
}
