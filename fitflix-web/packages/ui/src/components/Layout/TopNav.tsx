"use client";

import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';

export interface TopNavProps {
  height?: number;
  left?: React.ReactNode;
  center?: React.ReactNode;
  right?: React.ReactNode;
}

export function TopNav({ height = 64, left, center, right }: TopNavProps) {
  // Glassmorphism (blur + semi-transparent bg) handled via componentOverrides
  return (
    <AppBar position="fixed" color="default" elevation={0}>
      <Toolbar sx={{ height, minHeight: `${height}px !important`, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {left}
        </Box>
        {center && (
          <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, justifyContent: 'center' }}>
            {center}
          </Box>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {right}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
