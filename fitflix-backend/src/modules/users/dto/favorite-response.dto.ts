export interface FavoriteStudioResponse {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  coverPhotoUrl: string | null;
  favoritedAt: Date;
}

export interface FavoriteInstructorResponse {
  id: string;
  name: string;
  photoUrl: string | null;
  specialties: string[];
  studio: {
    id: string;
    name: string;
    slug: string;
  };
  favoritedAt: Date;
}
