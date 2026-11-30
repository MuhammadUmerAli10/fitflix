"use client";

import { Box, Typography } from "@mui/material";

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}

export function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <Box sx={{ display: "flex", gap: 2 }}>
      <Box sx={{ color: "text.secondary", mt: 0.5 }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
        <Box sx={{ mt: 0.5 }}>
          {typeof value === "string" ? (
            <Typography variant="body2" suppressHydrationWarning>{value}</Typography>
          ) : (
            value
          )}
        </Box>
      </Box>
    </Box>
  );
}
