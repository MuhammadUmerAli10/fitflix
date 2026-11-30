"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Box, Stack, Typography } from "@mui/material";
import { TextInput, Switch, Button, useToast, Accordion, AccordionSummary, AccordionDetails } from "@fitflix/ui";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { api } from "@fitflix/api-client";
import type { StudioSettings } from "@fitflix/api-client";
import { updateStudioSettingsSchema, type UpdateStudioSettingsFormData } from "@fitflix/validation";

interface SettingsFormProps {
  settings: StudioSettings;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { register, handleSubmit, control, formState: { errors, dirtyFields } } = useForm<UpdateStudioSettingsFormData>({
    resolver: zodResolver(updateStudioSettingsSchema),
    defaultValues: { bookingWindow: settings.bookingWindow, cancellation: settings.cancellation, approval: settings.approval, fitflixAvailability: settings.fitflixAvailability },
  });

  const mutation = useMutation({
    mutationFn: (data: UpdateStudioSettingsFormData) => api.studioManagement.updateSettings(data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["studio", "settings"] }); showToast({ message: "Settings updated successfully", type: "success" }); },
    onError: (error: Error) => { showToast({ message: error.message || "Failed to update settings", type: "error" }); },
  });

  return (
    <Box component="form" onSubmit={handleSubmit((data) => {
      const patch: Partial<UpdateStudioSettingsFormData> = {};
      if (dirtyFields.bookingWindow) patch.bookingWindow = data.bookingWindow;
      if (dirtyFields.cancellation) patch.cancellation = data.cancellation;
      if (dirtyFields.approval) patch.approval = data.approval;
      if (dirtyFields.fitflixAvailability) patch.fitflixAvailability = data.fitflixAvailability;
      if (Object.keys(patch).length === 0) { showToast({ message: "No changes to save", type: "info" }); return; }
      mutation.mutate(patch as UpdateStudioSettingsFormData);
    })} sx={{ maxWidth: 700 }}>
      <Stack spacing={2}>
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Booking Policy</Typography></AccordionSummary>
          <AccordionDetails>
            <Stack spacing={3}>
              <TextInput label="Advance Booking Days" type="number" {...register("bookingWindow.advanceDays")} error={!!errors.bookingWindow?.advanceDays} helperText={errors.bookingWindow?.advanceDays?.message || "How many days in advance customers can book"} />
              <TextInput label="Minimum Notice (minutes)" type="number" {...register("bookingWindow.minimumNoticeMinutes")} error={!!errors.bookingWindow?.minimumNoticeMinutes} helperText={errors.bookingWindow?.minimumNoticeMinutes?.message || "Minimum minutes before class start to allow booking"} />
            </Stack>
          </AccordionDetails>
        </Accordion>
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Cancellation Policy</Typography></AccordionSummary>
          <AccordionDetails>
            <TextInput label="Free Cancellation Window (hours)" type="number" {...register("cancellation.freeWindowHours")} error={!!errors.cancellation?.freeWindowHours} helperText={errors.cancellation?.freeWindowHours?.message || "Hours before class for free cancellation"} />
          </AccordionDetails>
        </Accordion>
        <Accordion defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Approval</Typography></AccordionSummary>
          <AccordionDetails>
            <Controller name="approval.autoApproveBookings" control={control} render={({ field }) => (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                <Typography variant="body2">Auto-approve bookings</Typography>
              </Box>
            )} />
          </AccordionDetails>
        </Accordion>
        <Accordion>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}><Typography variant="subtitle1" sx={{ fontWeight: 600 }}>FitFlix Availability</Typography></AccordionSummary>
          <AccordionDetails>
            <Controller name="fitflixAvailability.enabled" control={control} render={({ field }) => (
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                <Typography variant="body2">Show on FitFlix platform</Typography>
              </Box>
            )} />
          </AccordionDetails>
        </Accordion>
        <Button type="submit" variant="contained" loading={mutation.isPending} sx={{ mt: 2 }}>Save Settings</Button>
      </Stack>
    </Box>
  );
}
