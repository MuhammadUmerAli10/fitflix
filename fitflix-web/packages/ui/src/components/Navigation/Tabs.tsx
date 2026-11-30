"use client";

import * as React from 'react';
import MuiTabs, { type TabsProps as MuiTabsProps } from '@mui/material/Tabs';
import MuiTab, { type TabProps as MuiTabProps } from '@mui/material/Tab';
import Box from '@mui/material/Box';

export interface TabsProps extends MuiTabsProps {}
export interface TabProps extends MuiTabProps {}

// Pill-shaped indicator handled via componentOverrides
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  function Tabs(props, ref) {
    return <MuiTabs ref={ref} {...props} />;
  }
);

export const Tab = React.forwardRef<HTMLDivElement, TabProps>(
  function Tab(props, ref) {
    return <MuiTab ref={ref} {...props} />;
  }
);

// Helper for tab panels
export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

export function TabPanel({ children, value, index }: TabPanelProps) {
  return (
    <Box
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      sx={{ py: 3 }}
    >
      {value === index && children}
    </Box>
  );
}
