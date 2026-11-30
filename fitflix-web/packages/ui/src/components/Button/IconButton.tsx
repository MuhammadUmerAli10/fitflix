"use client";

import * as React from 'react';
import MuiIconButton, { type IconButtonProps as MuiIconButtonProps } from '@mui/material/IconButton';

export interface IconButtonProps extends MuiIconButtonProps {}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(props, ref) {
    // All premium styling (hover tint, press scale, focus ring) handled via componentOverrides
    return <MuiIconButton ref={ref} {...props} />;
  }
);
