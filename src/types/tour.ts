import type { IDatePickerControl } from './common';

// ----------------------------------------------------------------------

export type ITourFilters = {
  services: string[];
  destination: string[];
  tourGuides: ITourGuide[];
  startDate: IDatePickerControl;
  endDate: IDatePickerControl;
};

export type ITourGuide = {
  id: string;
  name: string;
  avatarUrl: string;
  phoneNumber: string;
};

export type ITourBooker = {
  id: string;
  name: string;
  guests: number;
  avatarUrl: string;
};

export type ITourItem = {
  batchNo
  :
  string,
  coverImage
  :
  string,
  createdAt
  :
  string,
  createdBy
  :
  string
  deleted
  :
  boolean,
  description
  :
  string,
  disclaimer
  :
  string,
  dressCode
  :
  string,
  eligibility
  :
  string,
  endDate
  :
  string,
  location
  :
  string,
  name
  :
  string,
  noOfDays
  :
  number,
  noOfSeats
  :
  number,
  startDate
  :
  string,
  state
  :
  string,
  updatedAt
  :

  string,
  _id
  :
  string

};
