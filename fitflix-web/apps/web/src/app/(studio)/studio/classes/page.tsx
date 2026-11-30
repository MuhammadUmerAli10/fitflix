"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { Button, Skeleton, EmptyState, Pagination, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioClassFilters } from "@fitflix/api-client";
import { ClassScheduleTable } from "@/components/studio/classes/ClassScheduleTable";
import { ClassFilters } from "@/components/studio/classes/ClassFilters";

function ClassesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<StudioClassFilters>(() => ({
    page: 1,
    pageSize: 10,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    status: searchParams.get("status") || undefined,
  }));

  const { data, isLoading } = useQuery({
    queryKey: ["studio", "classes", filters],
    queryFn: () => api.studioManagement.getClasses(filters),
  });

  const classes = data?.data ?? [];
  const pagination = data?.meta?.pagination;

  return (
    <PageContainer maxWidth="xl">
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Classes</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => router.push("/studio/classes/new")}>
          Create Class
        </Button>
      </Box>

      <ClassFilters filters={filters} onFilterChange={setFilters} />

      {isLoading ? (
        <Box>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={60} sx={{ borderRadius: 2, mb: 1 }} />
          ))}
        </Box>
      ) : classes.length === 0 ? (
        <EmptyState title="No classes found" description="Create your first class to get started." />
      ) : (
        <>
          <ClassScheduleTable classes={classes} />
          {pagination && pagination.totalPages > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination count={pagination.totalPages} page={pagination.page} onChange={(_, page) => setFilters((prev) => ({ ...prev, page }))} />
            </Box>
          )}
        </>
      )}
    </PageContainer>
  );
}

export default function ClassesPage() {
  return (
    <Suspense fallback={
      <PageContainer maxWidth="xl">
        <Skeleton height={40} width={200} sx={{ borderRadius: 2, mb: 3 }} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={60} sx={{ borderRadius: 2, mb: 1 }} />
        ))}
      </PageContainer>
    }>
      <ClassesContent />
    </Suspense>
  );
}
