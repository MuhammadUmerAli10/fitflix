"use client";

import * as React from 'react';
import MuiPagination, { type PaginationProps as MuiPaginationProps } from '@mui/material/Pagination';

export interface PaginationProps extends MuiPaginationProps {}

// Active page glow, rounded shape handled via componentOverrides
export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(props, ref) {
    return (
      <MuiPagination
        ref={ref as React.Ref<HTMLDivElement>}
        shape="rounded"
        color="primary"
        {...props}
      />
    );
  }
);
