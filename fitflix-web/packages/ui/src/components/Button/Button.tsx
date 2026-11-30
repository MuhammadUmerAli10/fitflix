"use client";

import * as React from 'react';
import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';

export interface ButtonProps extends MuiButtonProps {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ loading, disabled, children, startIcon, ...props }, ref) {
    const theme = useTheme();
    const brandPrimary = theme.palette.primary.main;

    return (
      <MuiButton
        ref={ref}
        disabled={disabled || loading}
        startIcon={loading ? undefined : startIcon}
        {...props}
      >
        {loading && (
          <Box
            component="span"
            sx={{ display: 'inline-flex', mr: 1, position: 'relative', width: 20, height: 20 }}
          >
            {/* Gradient spinner */}
            <svg width={20} height={20} style={{ position: 'absolute', top: 0, left: 0 }}>
              <defs>
                <linearGradient id="btn-spinner-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={brandPrimary} />
                  <stop offset="100%" stopColor={alpha(brandPrimary, 0.2)} />
                </linearGradient>
              </defs>
            </svg>
            <CircularProgress
              size={20}
              thickness={3}
              sx={{
                color: props.variant === 'contained' ? 'rgba(255,255,255,0.8)' : brandPrimary,
              }}
            />
          </Box>
        )}
        {children}
      </MuiButton>
    );
  }
);
