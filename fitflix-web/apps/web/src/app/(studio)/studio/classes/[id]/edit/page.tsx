"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Typography } from "@mui/material";
import { Skeleton, PageContainer, Breadcrumbs } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import NextLink from "next/link";
import { ClassForm } from "@/components/studio/classes/ClassForm";

function EditClassContent({ id }: { id: string }) {
  const { data: existingClass, isLoading } = useQuery({
    queryKey: ["studio", "class", id],
    queryFn: () => api.studioManagement.getClass(id),
  });

  if (isLoading) {
    return (
      <PageContainer>
        <Skeleton height={40} width={200} sx={{ borderRadius: 2, mb: 3 }} />
        <Skeleton height={400} sx={{ borderRadius: 2 }} />
      </PageContainer>
    );
  }

  if (!existingClass) {
    return (
      <PageContainer>
        <Typography variant="h5" color="text.secondary">Class not found</Typography>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Breadcrumbs
        LinkComponent={NextLink}
        items={[
          { label: "Dashboard", href: "/studio/dashboard" },
          { label: "Classes", href: "/studio/classes" },
          { label: "Edit Class" },
        ]}
      />
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>Edit Class</Typography>
      <ClassForm existingClass={existingClass} />
    </PageContainer>
  );
}

export default function EditClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <EditClassContent id={id} />;
}
