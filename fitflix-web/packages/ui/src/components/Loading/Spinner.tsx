"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import CircularProgress, { type CircularProgressProps } from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';

const SIZE_MAP: Record<string, number> = {
  small: 24,
  medium: 40,
  large: 64,
};

export interface SpinnerProps extends CircularProgressProps {
  fullPage?: boolean;
}

export function Spinner({ size = 40, thickness = 3.5, fullPage = false, ...props }: SpinnerProps) {
  const theme = useTheme();
  const gradId = React.useId();
  const numSize = typeof size === 'string' ? (SIZE_MAP[size] ?? 40) : size;

  const spinner = (
    <Box sx={{ position: 'relative', display: 'inline-flex', width: numSize, height: numSize }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.palette.brand.primary} />
            <stop offset="100%" stopColor={theme.palette.brand.accent} />
          </linearGradient>
        </defs>
      </svg>
      <CircularProgress
        size={numSize}
        thickness={thickness}
        sx={{ color: theme.palette.brand.primary, '& .MuiCircularProgress-circle': { stroke: `url(#${gradId})` } }}
        {...props}
      />
    </Box>
  );

  if (fullPage) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        {spinner}
      </Box>
    );
  }

  return spinner;
}
