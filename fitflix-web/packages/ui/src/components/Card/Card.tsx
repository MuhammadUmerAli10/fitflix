"use client";

import * as React from 'react';
import MuiCard, { type CardProps as MuiCardProps } from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { styled, alpha } from '@mui/material/styles';

export interface CardProps extends MuiCardProps {
  interactive?: boolean;
  noPadding?: boolean;
}

const StyledCard = styled(MuiCard, {
  shouldForwardProp: (prop) => prop !== 'interactive' && prop !== 'noPadding',
})<CardProps>(({ theme, interactive }) => ({
  // Base styling from componentOverrides
  ...(interactive && {
    cursor: 'pointer',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 3,
      background: `linear-gradient(90deg, ${theme.palette.brand.primary}, ${theme.palette.brand.accent})`,
      opacity: 0,
      transition: 'opacity 200ms ease-out',
      borderRadius: `${theme.shape.borderRadius}px ${theme.shape.borderRadius}px 0 0`,
    },
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
      borderColor: alpha(theme.palette.brand.primary, 0.4),
      '&::before': {
        opacity: 1,
      },
    },
  }),
}));

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  function Card({ children, noPadding, ...props }, ref) {
    return (
      <StyledCard ref={ref} {...props}>
        {noPadding ? children : <CardContent>{children}</CardContent>}
      </StyledCard>
    );
  }
);
