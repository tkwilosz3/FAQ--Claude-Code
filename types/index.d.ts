export type IndustrySlug =
  | "roofing"
  | "electricians"
  | "hvac"
  | "plumbers"
  | "pest-control"
  | "solar"
  | "garage-doors"
  | "custom-home-builders"
  | "general-contractors"
  | "automotive-dealers"
  | "pool-service"
  | "water-damage";

export interface PlaceData {
  name: string;
  formatted_address: string;
  address_components: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  opening_hours?: {
    weekday_text?: string[];
  };
  rating?: number;
  user_ratings_total?: number;
}

export interface ScrapeData {
  email?: string;
  bookingUrl?: string;
  phone?: string;
  serviceAreas?: string[];
  logoUrl?: string;
}

export interface City {
  name: string;
  county?: string;
  lat: number;
  lng: number;
}

export interface GenerationInput {
  industry: IndustrySlug;
  websiteUrl: string;
  googleMapsUrl: string;
  radiusMiles?: number;
  actions?: {
    showPhone?: boolean;
    showSms?: boolean;
    showBook?: boolean;
    showForm?: boolean;
    stickyMobileBar?: ("call" | "book")[];
  };
}

export interface TokenMap {
  BUSINESS_NAME: string;
  BUSINESS_URL: string;
  BUSINESS_PHONE: string;
  BUSINESS_PHONE_DIAL: string;
  BUSINESS_EMAIL: string;
  BUSINESS_DOMAIN: string;
  ADDRESS: string;
  CITY: string;
  STATE: string;
  ZIP: string;
  HOURS_BADGE: string;
  BOOKING_URL: string;
  RATING: string;
  RATING_COUNT: string;
  LAT: string;
  LNG: string;
  SERVICE_AREAS: string;
  TEL_LINK: string;
  SMS_LINK: string;
  BOOK_LINK: string;
  LOGO_URL: string;
  INDUSTRY: string;
}

export interface FAQ {
  q: string;
  intro: string;
  bullets: string[];
}

export interface FAQSection {
  group: string;
  faqs: FAQ[];
}

export interface FAQCategory {
  name: string;
  sections: FAQSection[];
}

export interface FAQData {
  industry: string;
  closing_line: string;
  categories: FAQCategory[];
}

export interface GenerationOutput {
  city: string;
  html: string;
}

export interface BulkJob extends GenerationInput {
  rowIndex: number;
}
