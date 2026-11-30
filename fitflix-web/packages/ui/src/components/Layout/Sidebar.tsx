"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export const SIDEBAR_COLLAPSED_WIDTH = 72;

export interface SidebarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SidebarProps {
  width?: number;
  items: SidebarItem[];
  activeId?: string;
  onItemClick?: (id: string) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  width = 260,
  items,
  activeId,
  onItemClick,
  header,
  footer,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const theme = useTheme();
  const brandPrimary = theme.palette.brand.primary;
  const currentWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : width;

  return (
    <Box
      sx={{
        width: currentWidth,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: alpha(theme.palette.surface.card, 0.8),
        backdropFilter: 'blur(20px)',
        borderRight: `1px solid ${theme.palette.border.default}`,
        overflow: 'visible',
        transition: 'width 250ms ease',
        position: 'relative',
      }}
    >
      {/* Floating collapse toggle on the right edge */}
      {onToggleCollapse && (
        <IconButton
          onClick={onToggleCollapse}
          size="small"
          sx={{
            position: 'absolute',
            top: 20,
            right: -14,
            zIndex: 1,
            width: 28,
            height: 28,
            backgroundColor: brandPrimary,
            color: theme.palette.primary.contrastText,
            boxShadow: `0 2px 8px ${alpha(brandPrimary, 0.4)}`,
            '&:hover': {
              backgroundColor: theme.palette.primary.dark,
            },
          }}
        >
          {collapsed ? (
            <ChevronRightIcon sx={{ fontSize: 16 }} />
          ) : (
            <ChevronLeftIcon sx={{ fontSize: 16 }} />
          )}
        </IconButton>
      )}
      {header && (
        <Box
          sx={{
            p: collapsed ? 1.5 : 2.5,
            borderBottom: `1px solid ${theme.palette.border.default}`,
            display: 'flex',
            justifyContent: 'center',
            overflow: 'hidden',
            transition: 'padding 250ms ease',
          }}
        >
          {!collapsed && header}
        </Box>
      )}
      <Box sx={{ flex: 1, p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5, overflow: 'hidden' }}>
        {items.map((item) => {
          const isActive = item.id === activeId;
          const itemContent = (
            <Box
              key={item.id}
              onClick={() => onItemClick?.(item.id)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: collapsed ? 0 : 2,
                py: 1.25,
                borderRadius: `${theme.shape.borderRadius}px`,
                cursor: 'pointer',
                transition: 'all 200ms ease-out',
                position: 'relative',
                color: isActive ? brandPrimary : theme.palette.text.secondary,
                backgroundColor: isActive ? alpha(brandPrimary, 0.1) : 'transparent',
                fontWeight: isActive ? 600 : 400,
                justifyContent: collapsed ? 'center' : 'flex-start',
                '&:hover': {
                  backgroundColor: isActive
                    ? alpha(brandPrimary, 0.1)
                    : alpha(brandPrimary, 0.05),
                },
                ...(isActive && {
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: '20%',
                    bottom: '20%',
                    width: 3,
                    borderRadius: '0 2px 2px 0',
                    backgroundColor: brandPrimary,
                  },
                }),
              }}
            >
              {item.icon && (
                <Box sx={{ display: 'flex', alignItems: 'center', fontSize: 20 }}>
                  {item.icon}
                </Box>
              )}
              {!collapsed && (
                <Typography variant="body2" sx={{ fontWeight: 'inherit', whiteSpace: 'nowrap' }}>
                  {item.label}
                </Typography>
              )}
            </Box>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.id} title={item.label} placement="right" arrow>
                {itemContent}
              </Tooltip>
            );
          }

          return <React.Fragment key={item.id}>{itemContent}</React.Fragment>;
        })}
      </Box>
      {footer && !collapsed && (
        <Box sx={{ p: 2.5, borderTop: `1px solid ${theme.palette.border.default}` }}>
          {footer}
        </Box>
      )}
    </Box>
  );
}
