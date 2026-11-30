import { z } from 'zod';

// Studio Registration (existing)
export const createStudioSchema = z.object({
  name: z.string().min(1, 'Studio name is required'),
  description: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
});
export type CreateStudioFormData = z.infer<typeof createStudioSchema>;

// Class Form
export const createClassSchema = z.object({
  classTypeId: z.string().min(1, 'Class type is required'),
  locationId: z.string().min(1, 'Location is required'),
  instructorId: z.string().optional(),
  startTime: z.string().min(1, 'Start time is required'),
  capacity: z.coerce.number().min(1, 'Capacity must be at least 1'),
});
export type CreateClassFormData = z.infer<typeof createClassSchema>;

// Instructor Form
export const createInstructorSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200, 'Name too long'),
  bio: z.string().max(2000, 'Bio too long').optional().or(z.literal('')),
  specialties: z.string().optional().or(z.literal('')),
});
export type CreateInstructorFormData = z.infer<typeof createInstructorSchema>;

// Location Form
export const createLocationSchema = z.object({
  name: z.string().min(1, 'Location name is required').max(200, 'Name too long'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  postalCode: z.string().optional().or(z.literal('')),
  country: z.string().min(1, 'Country is required'),
  timezone: z.string().min(1, 'Timezone is required'),
  amenities: z.array(z.string()).optional(),
});
export type CreateLocationFormData = z.infer<typeof createLocationSchema>;

// Studio Settings
export const updateStudioSettingsSchema = z.object({
  bookingWindow: z.object({
    advanceDays: z.coerce.number().min(1).max(90),
    minimumNoticeMinutes: z.coerce.number().min(0).max(1440),
  }),
  cancellation: z.object({
    freeWindowHours: z.coerce.number().min(0).max(168),
  }),
  approval: z.object({
    autoApproveBookings: z.boolean(),
  }),
  fitflixAvailability: z.object({
    enabled: z.boolean(),
    daysOfWeek: z.array(z.number()),
    timeRanges: z.array(z.object({
      start: z.string(),
      end: z.string(),
    })),
  }),
});
export type UpdateStudioSettingsFormData = z.infer<typeof updateStudioSettingsSchema>;

// Review Response
export const reviewResponseSchema = z.object({
  response: z.string().min(1, 'Response is required').max(2000, 'Response too long'),
});
export type ReviewResponseFormData = z.infer<typeof reviewResponseSchema>;
