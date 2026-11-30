"use client";

import { useQuery } from "@tanstack/react-query";
import { Box, Typography } from "@mui/material";
import { api } from "@fitflix/api-client";
import { Skeleton, Button, EmptyState } from "@fitflix/ui";
import { ClassCard } from "@/components/customer/classes/ClassCard";
import { useRouter } from "next/navigation";

export function RecommendedClasses() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["classes", { recommended: true }],
    queryFn: () =>
      api.classes.list({
        pageSize: 6,
        hasAvailability: true,
        dateFrom: new Date().toISOString().split("T")[0],
      }),
  });

  const classes = data?.data;

  if (isLoading) {
    return (
      <Box>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={320} sx={{ borderRadius: 2 }} />
          ))}
        </Box>
      </Box>
    );
  }

  if (!classes || classes.length === 0) {
    return <EmptyState title="No classes available" description="Check back soon for new classes in your area." />;
  }

  return (
    <Box>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2, mb: 3 }}>
        {classes.map((cls) => (
          <ClassCard key={cls.id} classData={cls} />
        ))}
      </Box>
      <Box sx={{ textAlign: "center" }}>
        <Button variant="outlined" onClick={() => router.push("/classes")}>Browse All Classes</Button>
      </Box>
    </Box>
  );
}
