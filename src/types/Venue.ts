export interface Venue {
  _id: string;
  name: string;
  type: string;
  capacity: number;
  description: string;
  images: string[];
  pricingRange?: string;
  amenities?: string;
  customTerms?: string;
}

