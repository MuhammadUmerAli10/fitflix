"use client";

import * as React from 'react';
import MuiRadioGroup, { type RadioGroupProps as MuiRadioGroupProps } from '@mui/material/RadioGroup';
import MuiRadio from '@mui/material/Radio';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';

export interface RadioOption {
  value: string;
  label: string;
}

export interface RadioGroupProps extends MuiRadioGroupProps {
  label?: string;
  options: RadioOption[];
}

export function RadioGroup({ label, options, ...props }: RadioGroupProps) {
  // Brand-colored radio dots handled via componentOverrides
  return (
    <FormControl>
      {label && <FormLabel sx={{ fontWeight: 600, mb: 1 }}>{label}</FormLabel>}
      <MuiRadioGroup {...props}>
        {options.map((opt) => (
          <FormControlLabel
            key={opt.value}
            value={opt.value}
            control={<MuiRadio />}
            label={opt.label}
          />
        ))}
      </MuiRadioGroup>
    </FormControl>
  );
}
