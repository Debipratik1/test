export type IDealerEmployee = {
  _id: string;
  email: string;
  DvId?: string;
  isRegistered?: boolean;
  createdBy?: string;
  updatedBy?: string;
  deleted?: boolean;
  deletedBy?: string;
  deletedAt?: Date;
}
