"use client";

import * as React from 'react';
import MuiButton, { type ButtonProps as MuiButtonProps } from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export interface LinkButtonProps extends Omit<MuiButtonProps, 'variant'> {}

const StyledLinkButton = styled(MuiButton)(({ theme }) => ({
  background: 'none',
  padding: '4px 2px',
  minWidth: 'auto',
  position: 'relative',
  color: theme.palette.brand.primary,
  fontWeight: 600,
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: 2,
    left: 0,
    width: '100%',
    height: 2,
    backgroundColor: theme.palette.brand.primary,
    transform: 'scaleX(0)',
    transformOrigin: 'left',
    transition: 'transform 250ms cubic-bezier(0.4, 0, 0.2, 1)',
    borderRadius: 1,
  },
  '&:hover': {
    background: 'none',
    '&::after': {
      transform: 'scaleX(1)',
    },
  },
}));

export const LinkButton = React.forwardRef<HTMLButtonElement, LinkButtonProps>(
  function LinkButton(props, ref) {
    return <StyledLinkButton ref={ref} variant="text" disableRipple {...props} />;
  }
);
