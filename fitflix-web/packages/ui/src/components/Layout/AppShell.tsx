"use client";

import * as React from 'react';
import Box from '@mui/material/Box';

export interface AppShellProps {
  sidebar?: React.ReactNode;
  topNav?: React.ReactNode;
  sidebarWidth?: number;
  topNavHeight?: number;
  children: React.ReactNode;
}

export function AppShell({
  sidebar,
  topNav,
  sidebarWidth = 260,
  topNavHeight = 64,
  children,
}: AppShellProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {sidebar && (
        <Box
          sx={{
            width: sidebarWidth,
            flexShrink: 0,
            position: 'fixed',
            top: topNav ? topNavHeight : 0,
            left: 0,
            bottom: 0,
            zIndex: 1100,
            transition: 'width 250ms ease',
          }}
        >
          {sidebar}
        </Box>
      )}
      <Box
        sx={{
          flex: 1,
          ml: sidebar ? `${sidebarWidth}px` : 0,
          mt: topNav ? `${topNavHeight}px` : 0,
          transition: 'margin-left 250ms ease',
          minHeight: `calc(100vh - ${topNav ? topNavHeight : 0}px)`,
        }}
      >
        {topNav}
        {children}
      </Box>
    </Box>
  );
}
