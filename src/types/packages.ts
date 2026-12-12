export interface PackageDestination {
  term_id: number;
  name: string;
  slug: string;
  description?: string;
  count?: number;
  tripCount?: number;
  image?: string | null;
  taxonomy?: string;
}

export interface PackageTrip {
  id: number;
  title: string;
  slug?: string;
  description?: string;
  excerpt?: string;
  featured_image?: string;
  acf: {
    destination?: PackageDestination[];
    price?: string | number;
    'old-price'?: string | number;
    duration?: string | number;
    advantages?: Array<{ text: string }>;
    disadvantages?: Array<{ text: string }>;
    days?: Array<{ day: { title: string; desc: string } }>;
    rate?: string | number;
    gallery?: string[];
    featured?: string[];
    'trip-type'?: string;
    'suggested-hotel'?: Array<{ text: string }>;
    'suggested-hotels'?: Array<{ text: string }>;
    faq_code?: string;
    trip_code?: string;
    countries?: PackageDestination[];
  };
}

export interface DestinationTripsResponse {
  destination: PackageDestination;
  trips: PackageTrip[];
}
