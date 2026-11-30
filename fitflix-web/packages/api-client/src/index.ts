export { apiClient } from './client';
export { queryClient } from './queryClient';
export { ApiError } from './errors';
export * from './types';

// Aggregated endpoints
import { authEndpoints } from './endpoints/auth';
import { bookingsEndpoints } from './endpoints/bookings';
import { classesEndpoints } from './endpoints/classes';
import { ledgerEndpoints } from './endpoints/ledger';
import { usersEndpoints } from './endpoints/users';
import { studiosEndpoints } from './endpoints/studios';
import { studioManagementEndpoints } from './endpoints/studioManagement';

export const api = {
  auth: authEndpoints,
  bookings: bookingsEndpoints,
  classes: classesEndpoints,
  ledger: ledgerEndpoints,
  users: usersEndpoints,
  studios: studiosEndpoints,
  studioManagement: studioManagementEndpoints,
};
