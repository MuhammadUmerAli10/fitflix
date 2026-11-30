"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Box, Stack } from "@mui/material";
import { TextInput, Select, Button, useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioClass } from "@fitflix/api-client";
import { createClassSchema, type CreateClassFormData } from "@fitflix/validation";

function dedup<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => { if (seen.has(item.id)) return false; seen.add(item.id); return true; });
}

interface ClassFormProps {
  existingClass?: StudioClass;
}

export function ClassForm({ existingClass }: ClassFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const isEditing = !!existingClass;

  const { data: classTypes } = useQuery({ queryKey: ["studio", "classTypes"], queryFn: () => api.studioManagement.getClassTypes() });
  const { data: instructors } = useQuery({ queryKey: ["studio", "instructors"], queryFn: () => api.studioManagement.getInstructors() });
  const { data: locations } = useQuery({ queryKey: ["studio", "locations"], queryFn: () => api.studioManagement.getLocations() });

  const { register, handleSubmit, formState: { errors } } = useForm<CreateClassFormData>({
    resolver: zodResolver(createClassSchema),
    defaultValues: existingClass
      ? { classTypeId: existingClass.classType.id, locationId: existingClass.location.id, instructorId: existingClass.instructor?.id || undefined, startTime: existingClass.startTime.slice(0, 16), capacity: existingClass.capacity }
      : { classTypeId: "", locationId: "", instructorId: "", startTime: "", capacity: 1 },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateClassFormData) => api.studioManagement.createClass(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "classes"] }); showToast({ message: "Class created successfully", type: "success" }); router.push("/studio/classes"); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to create class", type: "error" }); },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateClassFormData) => api.studioManagement.updateClass(existingClass!.id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "classes"] }); showToast({ message: "Class updated successfully", type: "success" }); router.push("/studio/classes"); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to update class", type: "error" }); },
  });

  const onSubmit = (data: CreateClassFormData) => {
    const payload = { ...data, instructorId: data.instructorId || undefined };
    if (isEditing) updateMutation.mutate(payload);
    else createMutation.mutate(payload);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const classTypeOptions = dedup(classTypes ?? []).filter((ct) => ct.isActive).map((ct) => ({ value: ct.id, label: `${ct.name} (${ct.category} - ${ct.creditCost} credits)` }));
  const locationOptions = dedup(locations ?? []).map((l) => ({ value: l.id, label: l.name }));
  const instructorOptions = [{ value: "", label: "No instructor" }, ...dedup(instructors ?? []).map((i) => ({ value: i.id, label: i.name }))];

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: 600 }}>
      <Stack spacing={3}>
        <Select label="Class Type" {...register("classTypeId")} error={!!errors.classTypeId} helperText={errors.classTypeId?.message} options={classTypeOptions} />
        <Select label="Location" {...register("locationId")} error={!!errors.locationId} helperText={errors.locationId?.message} options={locationOptions} />
        <Select label="Instructor" {...register("instructorId")} options={instructorOptions} />
        <TextInput label="Start Time" type="datetime-local" {...register("startTime")} error={!!errors.startTime} helperText={errors.startTime?.message} InputLabelProps={{ shrink: true }} />
        <TextInput label="Capacity" type="number" {...register("capacity")} error={!!errors.capacity} helperText={errors.capacity?.message} />
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button type="submit" variant="contained" loading={isPending}>{isEditing ? "Update Class" : "Create Class"}</Button>
          <Button variant="outlined" onClick={() => router.push("/studio/classes")}>Cancel</Button>
        </Box>
      </Stack>
    </Box>
  );
}
