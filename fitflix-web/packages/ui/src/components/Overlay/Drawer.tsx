"use client";

import * as React from 'react';
import MuiDrawer, { type DrawerProps as MuiDrawerProps } from '@mui/material/Drawer';
import Box from '@mui/material/Box';

export interface DrawerProps extends MuiDrawerProps {
  width?: number;
}

export function Drawer({ width = 360, children, ...props }: DrawerProps) {
  // Themed paper bg, border handled via componentOverrides
  return (
    <MuiDrawer {...props}>
      <Box sx={{ width, p: 3 }}>
        {children}
      </Box>
    </MuiDrawer>
  );
}
