"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme, keyframes } from '@mui/material/styles';

export type StatusType = 'active' | 'success' | 'warning' | 'error' | 'neutral';

export interface StatusPillProps {
  status: StatusType;
  label: string;
  pulse?: boolean;
}

const pulseAnimation = keyframes`
  0% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.6); }
  100% { opacity: 1; transform: scale(1); }
`;

export function StatusPill({ status, label, pulse = false }: StatusPillProps) {
  const theme = useTheme();

  const statusColorMap: Record<StatusType, string> = {
    active: theme.palette.brand.primary,
    success: theme.palette.status.success,
    warning: theme.palette.status.warning,
    error: theme.palette.status.error,
    neutral: theme.palette.text.secondary,
  };

  const color = statusColorMap[status];

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 0.5,
        borderRadius: 9999,
        backgroundColor: alpha(color, 0.1),
        border: `1px solid ${alpha(color, 0.25)}`,
      }}
    >
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: color,
          flexShrink: 0,
          ...(pulse && {
            animation: `${pulseAnimation} 2s ease-in-out infinite`,
          }),
        }}
      />
      <Typography
        variant="caption"
        sx={{ fontWeight: 600, color, lineHeight: 1, letterSpacing: '0.02em' }}
      >
        {label}
      </Typography>
    </Box>
  );
}
