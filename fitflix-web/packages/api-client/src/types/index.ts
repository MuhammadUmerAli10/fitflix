export enum UserRole {
  CONSUMER = 'CONSUMER',
  STUDIO_STAFF = 'STUDIO_STAFF',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface Booking {
  id: string;
  status: 'PENDING_APPROVAL' | 'CONFIRMED' | 'CANCELLED_BY_USER' | 'CANCELLED_BY_STUDIO' | 'NO_SHOW' | 'COMPLETED';
  creditsCost: number;
  checkedInAt: string | null;
  checkInMethod: 'QR_CODE' | 'MANUAL' | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  classSlot: {
    id: string;
    startTime: string;
    endTime: string;
    classType: {
      id: string;
      name: string;
      category: string;
      durationMinutes: number;
      creditCost: number;
    };
    studio: {
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
    };
    location: {
      id: string;
      name: string;
      address: string;
      city: string;
    };
    instructor: {
      id: string;
      name: string;
      photoUrl: string | null;
    } | null;
  };
}

export interface CreateBookingDto {
  classSlotId: string;
}

export interface CancellationRefund {
  amount: number;
  type: 'full' | 'partial' | 'none';
  subscriptionCreditsRefunded: number;
  purchasedCreditsRefunded: number;
}

export interface CancellationResponse {
  booking: Booking;
  refund: CancellationRefund;
}

export type BookingStatus = 'PENDING_APPROVAL' | 'CONFIRMED' | 'CANCELLED_BY_USER' | 'CANCELLED_BY_STUDIO' | 'NO_SHOW' | 'COMPLETED';

export interface BookingFilters {
  timeframe?: 'upcoming' | 'past';
  status?: BookingStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
  limit?: number;
}

// Pagination
export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    pagination: PaginationMeta;
  };
}

// Classes
export interface ClassQueryDto {
  page?: number;
  pageSize?: number;
  search?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  city?: string;
  category?: string[];
  level?: string[];
  classFormat?: string[];
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  timeFrom?: string;
  timeTo?: string;
  creditCostMin?: number;
  creditCostMax?: number;
  hasAvailability?: boolean;
}

export interface ClassSlotResponse {
  id: string;
  classType: {
    id: string;
    name: string;
    description: string | null;
    category: string;
    subcategory: string | null;
    level: string;
    durationMinutes: number;
    creditCost: number;
    genderRestriction: string;
    classFormat: string;
    virtualLink: string | null;
    imageUrl: string | null;
  };
  studio: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  location: {
    id: string;
    name: string;
    address: string;
    city: string;
    latitude: number | null;
    longitude: number | null;
    timezone: string;
    distance?: number;
  };
  instructor: {
    id: string;
    name: string;
    photoUrl: string | null;
  } | null;
  startTime: string;
  endTime: string;
  capacity: number | null;
  bookedCount: number;
  spotsLeft: number | null;
  status: string;
}

export interface ClassSlotDetailResponse extends ClassSlotResponse {
  studio: ClassSlotResponse['studio'] & {
    settings: {
      bookingWindow: {
        advanceDays: number;
        minimumNoticeMinutes: number;
      };
      cancellation: {
        freeWindowHours: number;
        lateCancelRefundPercent: number;
        noShowPenaltyCredits: number;
      };
    };
  };
}

// Filter Options
export interface FilterOptionItem {
  value: string;
  count: number;
}

export interface FilterOptionsResponse {
  categories: FilterOptionItem[];
  levels: FilterOptionItem[];
  classFormats: FilterOptionItem[];
  cities: string[];
}

// Ledger/Balance
export interface CreditBalanceResponse {
  credits: number;
}

// Credit Packs & Purchases
export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  priceEur: number;
  priceLabel: string;
  badge?: string;
}

export interface CreditPurchase {
  id: string;
  packName: string;
  credits: number;
  priceEur: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approvedAt: string | null;
}

// Users/Profile
export interface ProfileResponse {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null;
  dateOfBirth: string | null;
  preferredLocale: string;
  profilePhotoUrl: string | null;
}

export interface MeResponse {
  user: User;
  profile: ProfileResponse | null;
  balance: {
    credits: number;
  } | null;
  subscription: {
    id: string;
    status: string;
    tierId: string;
    currentPeriodEnd: string;
  } | null;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phone?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
  dateOfBirth?: string;
}

// Studios
export interface StudioQueryDto {
  page?: number;
  pageSize?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  city?: string;
  category?: string;
  amenities?: string[];
  search?: string;
}

export interface StudioListItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  coverPhotoUrl: string | null;
  status: string;
  rating: number | null;
  reviewCount: number;
  classCount: number;
  categories: string[];
  locations: StudioLocation[];
  distance?: number;
}

export interface StudioLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  postalCode: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  amenities: string[];
}

export interface StudioDetailResponse {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  coverPhotoUrl: string | null;
  status: string;
  rating: number | null;
  reviewCount: number;
  categories: string[];
  locations: StudioLocation[];
  settings: {
    bookingWindow: {
      advanceDays: number;
      minimumNoticeMinutes: number;
    };
    cancellation: {
      freeWindowHours: number;
      lateCancelRefundPercent?: number;
      noShowPenaltyCredits?: number;
    };
  };
}

// ===== STUDIO MANAGEMENT TYPES =====

// Dashboard (matches GET /studio/dashboard)
export interface StudioDashboardTodayBooking {
  id: string;
  consumerName: string;
  className: string;
  classStartTime: string;
  status: BookingStatus;
  checkedIn: boolean;
}

export interface StudioDashboardUpcomingClass {
  id: string;
  className: string;
  startTime: string;
  endTime: string;
  instructorName: string;
  locationName: string;
  capacity: number;
  bookedCount: number;
  spotsLeft: number;
}

export interface StudioDashboardStats {
  totalBookings: number;
  completedBookings: number;
  noShows: number;
  cancelledByUser: number;
  cancelledByStudio: number;
  averageRating: number;
  totalReviews: number;
}

export interface StudioDashboardResponse {
  todayBookings: StudioDashboardTodayBooking[];
  upcomingClasses: StudioDashboardUpcomingClass[];
  stats: StudioDashboardStats;
  todayClassesCount: number;
  upcomingClassesCount: number;
}

// Studio Class Types (matches GET /studio/class-types)
export interface StudioClassType {
  id: string;
  studioId: string;
  name: string;
  description: string | null;
  category: string;
  subcategory: string | null;
  level: string;
  durationMinutes: number;
  creditCost: number;
  genderRestriction: string;
  classFormat: string;
  virtualLink: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Studio Classes (management - matches GET /studio/classes)
export interface StudioClass {
  id: string;
  classType: {
    id: string;
    name: string;
    category: string;
    creditCost: number;
  };
  location: {
    id: string;
    name: string;
  };
  instructor: {
    id: string;
    name: string;
  } | null;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  bookings: number;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
}

export interface CreateStudioClassDto {
  classTypeId: string;
  locationId: string;
  instructorId?: string;
  startTime: string;
  capacity: number;
}

export interface UpdateStudioClassDto {
  classTypeId?: string;
  locationId?: string;
  instructorId?: string;
  startTime?: string;
  capacity?: number;
}

export interface StudioClassFilters {
  page?: number;
  pageSize?: number;
  dateFrom?: string;
  dateTo?: string;
  locationId?: string;
  instructorId?: string;
  status?: string;
}

// Studio Bookings (management - matches GET /studio/bookings)
export interface StudioBooking {
  id: string;
  status: BookingStatus;
  creditsCost: number;
  checkedInAt: string | null;
  checkInMethod: 'QR_CODE' | 'MANUAL' | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  classSlot: {
    id: string;
    startTime: string;
    endTime: string;
    classType: {
      id: string;
      name: string;
      category: string;
      durationMinutes: number;
      creditCost: number;
    };
    studio: {
      id: string;
      name: string;
      slug: string;
      logoUrl: string | null;
    };
    location: {
      id: string;
      name: string;
      address: string;
      city: string;
    };
    instructor: {
      id: string;
      name: string;
      photoUrl: string | null;
    } | null;
  };
  consumer: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export interface StudioBookingFilters {
  page?: number;
  pageSize?: number;
  dateFrom?: string;
  dateTo?: string;
  status?: BookingStatus;
}

// Instructors (matches GET /studio/instructors)
export interface Instructor {
  id: string;
  studioId: string;
  name: string;
  bio: string | null;
  photoUrl: string | null;
  specialties: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateInstructorDto {
  name: string;
  bio?: string;
  photoUrl?: string;
  specialties?: string[];
}

export interface UpdateInstructorDto {
  name?: string;
  bio?: string;
  photoUrl?: string;
  specialties?: string[];
  isActive?: boolean;
}

// Studio Managed Locations (matches GET /studio/locations)
export interface StudioManagedLocation {
  id: string;
  studioId: string;
  name: string;
  address: string;
  city: string;
  postalCode: string | null;
  country: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  amenities: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLocationDto {
  name: string;
  address: string;
  city: string;
  postalCode?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  amenities?: string[];
}

export interface UpdateLocationDto {
  name?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  amenities?: string[];
  isActive?: boolean;
}

// Studio Settings (matches GET /studio/settings)
export interface StudioSettings {
  bookingWindow: {
    advanceDays: number;
    minimumNoticeMinutes: number;
  };
  cancellation: {
    freeWindowHours: number;
  };
  approval: {
    autoApproveBookings: boolean;
  };
  fitflixAvailability: {
    enabled: boolean;
    daysOfWeek: number[];
    timeRanges: { start: string; end: string }[];
  };
}

export interface UpdateStudioSettingsDto {
  bookingWindow?: {
    advanceDays: number;
    minimumNoticeMinutes: number;
  };
  cancellation?: {
    freeWindowHours: number;
  };
  approval?: {
    autoApproveBookings: boolean;
  };
  fitflixAvailability?: {
    enabled: boolean;
    daysOfWeek: number[];
    timeRanges: { start: string; end: string }[];
  };
}

