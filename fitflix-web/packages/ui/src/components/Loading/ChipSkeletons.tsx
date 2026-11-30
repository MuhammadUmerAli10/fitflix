"use client";

import * as React from 'react';
import Stack from '@mui/material/Stack';
import { Skeleton } from './Skeleton';

const SKELETON_WIDTHS = [82, 95, 74, 88, 71, 93, 78, 86];

export interface ChipSkeletonsProps {
  count?: number;
}

export function ChipSkeletons({ count = 4 }: ChipSkeletonsProps) {
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          width={SKELETON_WIDTHS[i % SKELETON_WIDTHS.length]}
          height={24}
          sx={{ borderRadius: 4 }}
        />
      ))}
    </Stack>
  );
}
