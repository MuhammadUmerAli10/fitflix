"use client";

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import { alpha, useTheme, keyframes } from '@mui/material/styles';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastItemProps {
  toast: ToastData;
  onClose: (id: string) => void;
}

const slideIn = keyframes`
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const shrink = keyframes`
  from { width: 100%; }
  to { width: 0%; }
`;

const toastIcons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircleIcon fontSize="small" />,
  error: <ErrorIcon fontSize="small" />,
  warning: <WarningIcon fontSize="small" />,
  info: <InfoIcon fontSize="small" />,
};

export function ToastItem({ toast, onClose }: ToastItemProps) {
  const theme = useTheme();
  const duration = toast.duration || 4000;

  const colorMap: Record<ToastType, string> = {
    success: theme.palette.status.success,
    error: theme.palette.status.error,
    warning: theme.palette.status.warning,
    info: theme.palette.status.info,
  };

  const color = colorMap[toast.type];

  React.useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), duration);
    return () => clearTimeout(timer);
  }, [toast.id, duration, onClose]);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        p: 2,
        pr: 1,
        minWidth: 320,
        maxWidth: 420,
        backgroundColor: theme.palette.surface.card,
        border: `1px solid ${alpha(color, 0.25)}`,
        borderLeft: `4px solid ${color}`,
        borderRadius: `${theme.shape.borderRadius}px`,
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        animation: `${slideIn} 300ms cubic-bezier(0.4, 0, 0.2, 1)`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ color, display: 'flex', flexShrink: 0 }}>
        {toastIcons[toast.type]}
      </Box>
      <Typography variant="body2" sx={{ flex: 1, fontWeight: 500 }}>
        {toast.message}
      </Typography>
      <IconButton size="small" onClick={() => onClose(toast.id)} sx={{ flexShrink: 0 }}>
        <CloseIcon fontSize="small" />
      </IconButton>
      {/* Progress bar */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 3,
          backgroundColor: color,
          animation: `${shrink} ${duration}ms linear forwards`,
          borderRadius: '0 0 0 2px',
        }}
      />
    </Box>
  );
}
