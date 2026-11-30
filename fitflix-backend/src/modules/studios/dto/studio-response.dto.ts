export interface StudioLocationResponse {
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
  distance?: number; // in km, only when lat/lng provided
}

export interface StudioListItemResponse {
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
  locations: StudioLocationResponse[];
  categories: string[];
  distance?: number; // closest location distance in km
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
  locations: StudioLocationResponse[];
  categories: string[];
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
}

export interface InstructorListItemResponse {
  id: string;
  name: string;
  bio: string | null;
  photoUrl: string | null;
  specialties: string[];
}

export interface ClassSlotListItemResponse {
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
    imageUrl: string | null;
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
  startTime: Date;
  endTime: Date;
  capacity: number | null;
  bookedCount: number;
  spotsLeft: number | null;
  status: string;
}
