"use client";

import * as React from 'react';
import Dialog, { type DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export interface ModalProps extends Omit<DialogProps, 'title'> {
  title?: string;
  actions?: React.ReactNode;
}

export function Modal({ title, actions, children, onClose, ...props }: ModalProps) {
  // Frosted backdrop, scale-in, themed paper handled via componentOverrides
  return (
    <Dialog
      maxWidth="sm"
      fullWidth
      onClose={onClose}
      {...props}
    >
      {title && (
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600 }}>
          {title}
          {onClose && (
            <IconButton
              size="small"
              onClick={(e) => (onClose as (event: React.SyntheticEvent, reason: string) => void)?.(e, 'closeButton')}
              sx={{ ml: 1 }}
              aria-label="Close"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </DialogTitle>
      )}
      <DialogContent>{children}</DialogContent>
      {actions && <DialogActions sx={{ px: 3, pb: 2.5 }}>{actions}</DialogActions>}
    </Dialog>
  );
}
