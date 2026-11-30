"use client";

import { Typography } from "@mui/material";
import { PageContainer, Breadcrumbs } from "@fitflix/ui";
import NextLink from "next/link";
import { ClassForm } from "@/components/studio/classes/ClassForm";

export default function NewClassPage() {
  return (
    <PageContainer>
      <Breadcrumbs
        LinkComponent={NextLink}
        items={[
          { label: "Dashboard", href: "/studio/dashboard" },
          { label: "Classes", href: "/studio/classes" },
          { label: "Create New Class" },
        ]}
      />
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Create New Class
      </Typography>
      <ClassForm />
    </PageContainer>
  );
}
