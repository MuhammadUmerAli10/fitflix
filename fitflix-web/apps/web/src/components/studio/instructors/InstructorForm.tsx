"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack } from "@mui/material";
import { TextInput, Button, useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { Instructor, CreateInstructorDto } from "@fitflix/api-client";
import { createInstructorSchema, type CreateInstructorFormData } from "@fitflix/validation";

interface InstructorFormProps {
  existingInstructor?: Instructor | null;
  onSuccess: () => void;
}

function toDto(data: CreateInstructorFormData): CreateInstructorDto {
  return { name: data.name, bio: data.bio || undefined, specialties: data.specialties ? data.specialties.split(",").map((s) => s.trim()).filter(Boolean) : [] };
}

export function InstructorForm({ existingInstructor, onSuccess }: InstructorFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const isEditing = !!existingInstructor;

  const { register, handleSubmit, formState: { errors } } = useForm<CreateInstructorFormData>({
    resolver: zodResolver(createInstructorSchema),
    defaultValues: existingInstructor ? { name: existingInstructor.name, bio: existingInstructor.bio || "", specialties: existingInstructor.specialties.join(", ") } : {},
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateInstructorDto) => api.studioManagement.createInstructor(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "instructors"] }); showToast({ message: "Instructor added successfully", type: "success" }); onSuccess(); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to add instructor", type: "error" }); },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateInstructorDto) => api.studioManagement.updateInstructor(existingInstructor!.id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "instructors"] }); showToast({ message: "Instructor updated successfully", type: "success" }); onSuccess(); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to update instructor", type: "error" }); },
  });

  const onSubmit = (data: CreateInstructorFormData) => { const dto = toDto(data); if (isEditing) updateMutation.mutate(dto); else createMutation.mutate(dto); };
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={3} sx={{ mt: 1 }}>
      <TextInput label="Name" {...register("name")} error={!!errors.name} helperText={errors.name?.message} />
      <TextInput label="Bio" {...register("bio")} error={!!errors.bio} helperText={errors.bio?.message} multiline rows={3} />
      <TextInput label="Specialties (comma separated)" {...register("specialties")} helperText="e.g., Hatha, Vinyasa, Power Yoga" />
      <Button type="submit" variant="contained" loading={isPending}>{isEditing ? "Update Instructor" : "Add Instructor"}</Button>
    </Stack>
  );
}
