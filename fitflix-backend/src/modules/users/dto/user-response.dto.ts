import { UserRole, UserStatus, Gender } from '@prisma/client';

export interface ProfileResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  gender: Gender | null;
  dateOfBirth: Date | null;
  preferredLocale: string;
  profilePhotoUrl: string | null;
}

export interface BalanceResponseDto {
  subscriptionCredits: number;
  purchasedCredits: number;
  totalCredits: number;
}

export interface MeResponseDto {
  user: {
    id: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    emailVerified: boolean;
    createdAt: Date;
  };
  profile: ProfileResponseDto | null;
  balance: BalanceResponseDto | null;
  subscription: {
    id: string;
    status: string;
    tierId: string;
    currentPeriodEnd: Date;
  } | null;
}
