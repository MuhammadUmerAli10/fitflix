"use client";

import { Box, LinearProgress, Typography } from "@mui/material";
import { useMemo } from "react";

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "grey" };

    let score = 0;
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 25;
    if (/[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 25;
    if (/[^A-Za-z0-9]/.test(password)) score += 25; // Special char bonus

    score = Math.min(score, 100);

    if (score < 50) return { score, label: "Weak", color: "error" };
    if (score < 75) return { score, label: "Fair", color: "warning" };
    if (score < 100) return { score, label: "Good", color: "info" };
    return { score, label: "Strong", color: "success" };
  }, [password]);

  if (!password) return null;

  return (
    <Box sx={{ mt: 1 }}>
      <LinearProgress
        variant="determinate"
        value={strength.score}
        color={strength.color as any}
        sx={{ height: 6, borderRadius: 1 }}
      />
      <Typography variant="caption" color={`${strength.color}.main`} sx={{ mt: 0.5, display: "block" }}>
        Password strength: {strength.label}
      </Typography>
    </Box>
  );
}
