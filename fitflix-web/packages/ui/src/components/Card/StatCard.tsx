"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { Card } from './Card';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    direction: 'up' | 'down';
    value: string;
  };
  onClick?: () => void;
}

export function StatCard({ label, value, icon, trend, onClick }: StatCardProps) {
  const theme = useTheme();
  const brandPrimary = theme.palette.brand.primary;
  const trendColor = trend?.direction === 'up'
    ? theme.palette.status.success
    : theme.palette.status.error;

  return (
    <Card interactive={!!onClick} onClick={onClick}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', fontWeight: 500, mb: 1 }}
          >
            {label}
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontFamily: '"Sora", "Inter", sans-serif',
              fontWeight: 700,
              lineHeight: 1.1,
              mb: 1,
              transition: 'all 300ms ease-out',
              '&:hover': {
                background: `linear-gradient(135deg, ${brandPrimary}, ${theme.palette.brand.accent})`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              },
            }}
          >
            {value}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minHeight: 24 }}>
            {trend && (
              <>
                {trend.direction === 'up'
                  ? <TrendingUpIcon sx={{ fontSize: 18, color: trendColor }} />
                  : <TrendingDownIcon sx={{ fontSize: 18, color: trendColor }} />
                }
                <Typography variant="body2" sx={{ color: trendColor, fontWeight: 600 }}>
                  {trend.value}
                </Typography>
              </>
            )}
          </Box>
        </Box>
        {icon && (
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: alpha(brandPrimary, 0.1),
              color: brandPrimary,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
    </Card>
  );
}
