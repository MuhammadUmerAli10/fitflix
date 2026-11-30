"use client";

import * as React from 'react';
import MuiCheckbox, { type CheckboxProps as MuiCheckboxProps } from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';

export interface CheckboxProps extends MuiCheckboxProps {
  label?: string;
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  function Checkbox({ label, ...props }, ref) {
    // Bounce animation and brand color handled via componentOverrides
    const checkbox = <MuiCheckbox ref={ref} {...props} />;
    if (label) {
      return <FormControlLabel control={checkbox} label={label} />;
    }
    return checkbox;
  }
);
