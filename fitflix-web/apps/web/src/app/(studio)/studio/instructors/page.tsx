"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Typography, Grid } from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { Button, Skeleton, EmptyState, Modal, PageContainer } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { InstructorCard } from "@/components/studio/instructors/InstructorCard";
import { InstructorForm } from "@/components/studio/instructors/InstructorForm";
import type { Instructor } from "@fitflix/api-client";

export default function InstructorsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);

  const { data: instructors, isLoading } = useQuery({
    queryKey: ["studio", "instructors"],
    queryFn: () => api.studioManagement.getInstructors(),
  });

  const handleEdit = (instructor: Instructor) => { setEditingInstructor(instructor); setFormOpen(true); };
  const handleClose = () => { setFormOpen(false); setEditingInstructor(null); };

  return (
    <PageContainer maxWidth="xl">
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>Instructors</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setFormOpen(true)}>Add Instructor</Button>
      </Box>

      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}><Skeleton height={200} sx={{ borderRadius: 2 }} /></Grid>
          ))}
        </Grid>
      ) : !instructors || instructors.length === 0 ? (
        <EmptyState title="No instructors yet" description="Add your first instructor to get started." />
      ) : (
        <Grid container spacing={3}>
          {instructors.map((instructor) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={instructor.id}>
              <InstructorCard instructor={instructor} onEdit={() => handleEdit(instructor)} />
            </Grid>
          ))}
        </Grid>
      )}

      <Modal open={formOpen} onClose={handleClose} title={editingInstructor ? "Edit Instructor" : "Add Instructor"}>
        <InstructorForm existingInstructor={editingInstructor} onSuccess={handleClose} />
      </Modal>
    </PageContainer>
  );
}
