"use client";

import * as React from 'react';
import MuiBadge, { type BadgeProps as MuiBadgeProps } from '@mui/material/Badge';
import { styled, keyframes } from '@mui/material/styles';

export interface BadgeProps extends MuiBadgeProps {
  pulse?: boolean;
}

const pulseAnimation = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.5); }
  70% { box-shadow: 0 0 0 6px rgba(139, 92, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
`;

const StyledBadge = styled(MuiBadge, {
  shouldForwardProp: (prop) => prop !== 'pulse',
})<BadgeProps>(({ pulse }) => ({
  ...(pulse && {
    '& .MuiBadge-badge': {
      animation: `${pulseAnimation} 1.5s ease-in-out infinite`,
    },
  }),
}));

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  function Badge(props, ref) {
    return <StyledBadge ref={ref} color="primary" {...props} />;
  }
);
