"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack } from "@mui/material";
import { TextInput, Select, Button, useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import type { StudioManagedLocation } from "@fitflix/api-client";
import { createLocationSchema, type CreateLocationFormData } from "@fitflix/validation";

const TIMEZONE_OPTIONS = [
  { value: "Europe/Vilnius", label: "Europe/Vilnius" },
  { value: "Europe/Berlin", label: "Europe/Berlin" },
  { value: "Europe/London", label: "Europe/London" },
  { value: "Europe/Paris", label: "Europe/Paris" },
  { value: "America/New_York", label: "America/New York" },
  { value: "America/Los_Angeles", label: "America/Los Angeles" },
];

interface LocationFormProps {
  existingLocation?: StudioManagedLocation | null;
  onSuccess: () => void;
}

export function LocationForm({ existingLocation, onSuccess }: LocationFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const isEditing = !!existingLocation;

  const { register, handleSubmit, formState: { errors } } = useForm<CreateLocationFormData>({
    resolver: zodResolver(createLocationSchema),
    defaultValues: existingLocation
      ? { name: existingLocation.name, address: existingLocation.address, city: existingLocation.city, postalCode: existingLocation.postalCode || "", country: existingLocation.country, timezone: existingLocation.timezone }
      : { timezone: "Europe/Vilnius" },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateLocationFormData) => api.studioManagement.createLocation(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "locations"] }); showToast({ message: "Location added successfully", type: "success" }); onSuccess(); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to add location", type: "error" }); },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateLocationFormData) => api.studioManagement.updateLocation(existingLocation!.id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "locations"] }); showToast({ message: "Location updated successfully", type: "success" }); onSuccess(); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to update location", type: "error" }); },
  });

  const onSubmit = (data: CreateLocationFormData) => { if (isEditing) updateMutation.mutate(data); else createMutation.mutate(data); };
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Stack component="form" onSubmit={handleSubmit(onSubmit)} spacing={3} sx={{ mt: 1 }}>
      <TextInput label="Name" {...register("name")} error={!!errors.name} helperText={errors.name?.message} />
      <TextInput label="Address" {...register("address")} error={!!errors.address} helperText={errors.address?.message} />
      <TextInput label="City" {...register("city")} error={!!errors.city} helperText={errors.city?.message} />
      <TextInput label="Postal Code" {...register("postalCode")} />
      <TextInput label="Country" {...register("country")} error={!!errors.country} helperText={errors.country?.message} />
      <Select label="Timezone" {...register("timezone")} error={!!errors.timezone} helperText={errors.timezone?.message} options={TIMEZONE_OPTIONS} />
      <Button type="submit" variant="contained" loading={isPending}>{isEditing ? "Update Location" : "Add Location"}</Button>
    </Stack>
  );
}
