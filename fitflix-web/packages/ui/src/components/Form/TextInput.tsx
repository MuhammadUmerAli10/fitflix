"use client";

import * as React from 'react';
import MuiTextField, { type TextFieldProps as MuiTextFieldProps } from '@mui/material/TextField';

export type TextInputProps = MuiTextFieldProps & {
  // All premium styling (focus ring, border transitions) handled via componentOverrides
};

export const TextInput = React.forwardRef<HTMLDivElement, TextInputProps>(
  function TextInput(props, ref) {
    return <MuiTextField ref={ref} fullWidth variant="outlined" {...props} />;
  }
);
