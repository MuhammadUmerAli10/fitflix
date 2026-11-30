"use client";

import * as React from 'react';
import MuiChip, { type ChipProps as MuiChipProps } from '@mui/material/Chip';

export interface ChipProps extends MuiChipProps {}

// Premium styling (tinted bg, hover scale, etc.) handled via componentOverrides
export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  function Chip(props, ref) {
    return <MuiChip ref={ref} {...props} />;
  }
);
