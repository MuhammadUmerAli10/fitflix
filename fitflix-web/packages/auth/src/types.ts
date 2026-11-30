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
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}
