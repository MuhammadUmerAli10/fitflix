"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

export interface InfoPanelProps {
  variant: 'info' | 'success' | 'warning' | 'error';
  title: string;
  children: React.ReactNode;
}

const variantIcons = {
  info: InfoOutlinedIcon,
  success: CheckCircleOutlineIcon,
  warning: WarningAmberIcon,
  error: ErrorOutlineIcon,
};

export function InfoPanel({ variant, title, children }: InfoPanelProps) {
  const theme = useTheme();
  const statusColor = theme.palette.status[variant];
  const Icon = variantIcons[variant];

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        p: 2.5,
        borderRadius: `${theme.shape.borderRadius}px`,
        backgroundColor: alpha(statusColor, 0.06),
        borderLeft: `4px solid ${statusColor}`,
        border: `1px solid ${alpha(statusColor, 0.2)}`,
        borderLeftWidth: 4,
        borderLeftColor: statusColor,
      }}
    >
      <Icon sx={{ color: statusColor, fontSize: 22, mt: 0.25, flexShrink: 0 }} />
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
          {title}
        </Typography>
        <Box sx={{ color: 'text.secondary', typography: 'body2' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
