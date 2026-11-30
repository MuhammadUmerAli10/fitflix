"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Box } from "@mui/material";
import { Button, TextInput, Select, Alert, Card } from "@fitflix/ui";
import { useToast } from "@fitflix/ui";
import { api } from "@fitflix/api-client";
import { updateProfileSchema, type UpdateProfileFormData } from "@fitflix/validation";
import type { MeResponse } from "@fitflix/api-client";

interface ProfileFormProps {
  userData: MeResponse | undefined;
}

export function ProfileForm({ userData }: ProfileFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const profile = userData?.profile;

  const { register, handleSubmit, formState: { errors, isDirty }, reset, watch, setValue } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      phone: profile?.phone || "",
      gender: profile?.gender ?? undefined,
      dateOfBirth: profile?.dateOfBirth || "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        firstName: profile.firstName || "",
        lastName: profile.lastName || "",
        phone: profile.phone || "",
        gender: profile.gender || undefined,
        dateOfBirth: profile.dateOfBirth || "",
      });
    }
  }, [profile, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: UpdateProfileFormData) => api.users.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      showToast({ message: "Profile updated successfully", type: "success" });
      setFormError(null);
    },
    onError: (error: Error) => {
      const message = error?.message || "Failed to update profile";
      setFormError(message);
      showToast({ message, type: "error" });
    },
  });

  const onSubmit = (data: UpdateProfileFormData) => {
    setFormError(null);
    updateMutation.mutate(data);
  };

  return (
    <Card>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ p: 3 }}>
        {formError && <Alert severity="error" sx={{ mb: 3 }}>{formError}</Alert>}
        <TextInput label="Email" value={userData?.user?.email || ""} disabled helperText="Email cannot be changed" sx={{ mb: 3 }} />
        <TextInput {...register("firstName")} label="First Name" error={!!errors.firstName} helperText={errors.firstName?.message} disabled={updateMutation.isPending} sx={{ mb: 3 }} />
        <TextInput {...register("lastName")} label="Last Name" error={!!errors.lastName} helperText={errors.lastName?.message} disabled={updateMutation.isPending} sx={{ mb: 3 }} />
        <TextInput {...register("phone")} label="Phone Number" type="tel" placeholder="+1234567890" error={!!errors.phone} helperText={errors.phone?.message || "Format: +1234567890"} disabled={updateMutation.isPending} sx={{ mb: 3 }} />
        <Select
          label="Gender"
          value={watch("gender") ?? ""}
          onChange={(e) => {
            const val = e.target.value as string;
            setValue("gender", val === "" ? undefined : val as UpdateProfileFormData["gender"], { shouldDirty: true });
          }}
          options={[
            { value: "", label: "Select gender" },
            { value: "MALE", label: "Male" },
            { value: "FEMALE", label: "Female" },
            { value: "OTHER", label: "Other" },
            { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
          ]}
          error={!!errors.gender}
          helperText={errors.gender?.message}
          disabled={updateMutation.isPending}
          sx={{ mb: 3 }}
        />
        <TextInput {...register("dateOfBirth")} label="Date of Birth" type="date" error={!!errors.dateOfBirth} helperText={errors.dateOfBirth?.message} disabled={updateMutation.isPending} InputLabelProps={{ shrink: true }} sx={{ mb: 3 }} />
        <Button type="submit" variant="contained" fullWidth size="large" loading={updateMutation.isPending} disabled={!isDirty}>Save Changes</Button>
      </Box>
    </Card>
  );
}
