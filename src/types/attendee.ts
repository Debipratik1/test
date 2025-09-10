export enum UserRole {
  DEALER_EMP = 811,
}

export interface IdProof {
  type: string;
  url: string;
}

export interface AppUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: string;
   tShirtSize?: string;
  jacketSize?: string;
  phone: string;
  role: UserRole;
}

export interface Attendee {
  _id: string;
  idProof?: IdProof;
  drivingLicense?: string;
  appUser: AppUser | null;
  status: string;
  batch: string;

}

export interface AttendeeResponse {
  total: number;
  $limit: number;
  $skip: number;
  data: Attendee[];
}

