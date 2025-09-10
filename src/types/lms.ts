export type Ilms = {
  _id: string;
  lmsID: string
  firstName: string;
  lastName: string;
  designation: string;
  isRegistered?: boolean;
  registeratedUserNumber?: string;
  createdBy?: string;
  updatedBy?: string;
  deleted?: boolean;
  deletedBy?: string;
  deletedAt?: Date;
};
