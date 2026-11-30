import { z } from 'zod';

// Placeholder for booking validation schemas
// Will be expanded in Phase 3 (Customer App)

export const createBookingSchema = z.object({
  classSlotId: z.string().uuid('Invalid class slot ID'),
});

export type CreateBookingFormData = z.infer<typeof createBookingSchema>;
