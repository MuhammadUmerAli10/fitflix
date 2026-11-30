export interface InstructorDetailResponse {
  id: string;
  name: string;
  bio: string | null;
  photoUrl: string | null;
  specialties: string[];
  studio: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
  upcomingClasses: {
    id: string;
    name: string;
    category: string;
    startTime: Date;
    location: {
      id: string;
      name: string;
      city: string;
    };
  }[];
}
