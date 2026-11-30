"use client";

import * as React from 'react';
import MuiAlert, { type AlertProps as MuiAlertProps } from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';

export interface AlertProps extends MuiAlertProps {
  title?: string;
}

// Left color stripe and themed styling handled via componentOverrides
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  function Alert({ title, children, ...props }, ref) {
    return (
      <MuiAlert ref={ref} variant="standard" {...props}>
        {title && <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>}
        {children}
      </MuiAlert>
    );
  }
);
