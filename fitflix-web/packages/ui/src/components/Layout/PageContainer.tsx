"use client";

import * as React from 'react';
import Container from '@mui/material/Container';
import type { SxProps, Theme } from '@mui/material/styles';
import type { Breakpoint } from '@mui/material';

export interface PageContainerProps {
  maxWidth?: Breakpoint | false;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

export function PageContainer({
  maxWidth = 'lg',
  children,
  sx,
}: PageContainerProps) {
  return (
    <Container
      maxWidth={maxWidth}
      sx={[
        { py: 4 },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Container>
  );
}
