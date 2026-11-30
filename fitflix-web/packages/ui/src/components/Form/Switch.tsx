"use client";

import * as React from 'react';
import MuiSwitch, { type SwitchProps as MuiSwitchProps } from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';

export interface SwitchProps extends MuiSwitchProps {
  label?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch({ label, ...props }, ref) {
    // Gradient track and thumb shadow handled via componentOverrides
    const switchEl = <MuiSwitch ref={ref} {...props} />;
    if (label) {
      return <FormControlLabel control={switchEl} label={label} />;
    }
    return switchEl;
  }
);
