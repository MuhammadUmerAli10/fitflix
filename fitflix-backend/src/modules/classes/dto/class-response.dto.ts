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
  startTime: Date;
  endTime: Date;
  capacity: number | null;
  bookedCount: number;
  spotsLeft: number | null;
  status: string;
}

export interface ClassSlotDetailResponse extends ClassSlotResponse {
  studio: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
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

export interface CategoryResponse {
  category: string;
  subcategories: string[];
  count: number;
}

export interface FilterOptionsResponse {
  categories: { value: string; count: number }[];
  levels: { value: string; count: number }[];
  classFormats: { value: string; count: number }[];
  cities: string[];
}
