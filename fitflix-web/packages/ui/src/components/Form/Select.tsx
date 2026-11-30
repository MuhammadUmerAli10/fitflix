"use client";

import * as React from 'react';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MuiSelect, { type SelectProps as MuiSelectProps } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormHelperText from '@mui/material/FormHelperText';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<MuiSelectProps<string>, 'children'> {
  options: SelectOption[];
  helperText?: string;
}

export const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  function Select({ options, label, helperText, error, fullWidth = true, ...props }, ref) {
    const labelId = `select-label-${React.useId()}`;
    return (
      <FormControl fullWidth={fullWidth} error={error} ref={ref}>
        {label && <InputLabel id={labelId}>{label}</InputLabel>}
        <MuiSelect<string> labelId={labelId} label={label} {...props}>
          {options.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </MuiSelect>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    );
  }
);
