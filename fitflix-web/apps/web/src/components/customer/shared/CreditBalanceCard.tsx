"use client";

import { Box, Typography } from "@mui/material";
import { Card } from "@fitflix/ui";
import type { CreditBalanceResponse } from "@fitflix/api-client";

interface CreditBalanceCardProps {
  balance: CreditBalanceResponse | undefined;
  variant?: "compact" | "full";
}

export function CreditBalanceCard({ balance, variant = "full" }: CreditBalanceCardProps) {
  if (!balance) {
    return (
      <Card sx={{ height: "100%" }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }} gutterBottom>Credit Balance</Typography>
        <Typography color="text.secondary">No balance information available</Typography>
      </Card>
    );
  }

  const { credits } = balance;

  if (variant === "compact") {
    return (
      <Card sx={{ height: "100%" }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 1 }}>Credit Balance</Typography>
        <Typography variant="h3" sx={{ fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 700, lineHeight: 1.1, mb: 1 }}>{credits}</Typography>
        <Typography variant="body2" color="text.secondary">Available for bookings</Typography>
      </Card>
    );
  }

  return (
    <Card sx={{ background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.primary.main}05 100%)`, border: (theme) => `1px solid ${theme.palette.primary.main}30` }}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>Total Credits</Typography>
          <Typography variant="h2" sx={{ fontFamily: '"Sora", "Inter", sans-serif', fontWeight: 700, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", mb: 1 }}>{credits}</Typography>
          <Typography variant="body2" color="text.secondary">Available for bookings</Typography>
        </Box>
      </Box>
    </Card>
  );
}
