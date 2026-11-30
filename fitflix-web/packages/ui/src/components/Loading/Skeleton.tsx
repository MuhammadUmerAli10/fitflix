"use client";

import * as React from 'react';
import MuiSkeleton, { type SkeletonProps as MuiSkeletonProps } from '@mui/material/Skeleton';

export interface SkeletonProps extends MuiSkeletonProps {}

// Purple shimmer effect handled via componentOverrides
export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(
  function Skeleton(props, ref) {
    return <MuiSkeleton ref={ref} animation="wave" {...props} />;
  }
);
