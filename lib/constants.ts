import { City } from "@/types";

export const AZ_CITIES: City[] = [
  // Phoenix Metro Area
  { name: "Phoenix", county: "Maricopa", lat: 33.4484, lng: -112.0740 },
  { name: "Scottsdale", county: "Maricopa", lat: 33.4942, lng: -111.9261 },
  { name: "Mesa", county: "Maricopa", lat: 33.4152, lng: -111.8315 },
  { name: "Chandler", county: "Maricopa", lat: 33.3062, lng: -111.8413 },
  { name: "Glendale", county: "Maricopa", lat: 33.5387, lng: -112.1860 },
  { name: "Tempe", county: "Maricopa", lat: 33.4255, lng: -111.9400 },
  { name: "Peoria", county: "Maricopa", lat: 33.5806, lng: -112.2374 },
  { name: "Gilbert", county: "Maricopa", lat: 33.3528, lng: -111.7890 },
  { name: "Surprise", county: "Maricopa", lat: 33.6292, lng: -112.3679 },
  { name: "Avondale", county: "Maricopa", lat: 33.4356, lng: -112.3496 },
  { name: "Goodyear", county: "Maricopa", lat: 33.4353, lng: -112.3576 },
  { name: "Buckeye", county: "Maricopa", lat: 33.3703, lng: -112.5838 },
  { name: "Queen Creek", county: "Maricopa", lat: 33.2487, lng: -111.6343 },
  { name: "Fountain Hills", county: "Maricopa", lat: 33.6119, lng: -111.7174 },
  { name: "Paradise Valley", county: "Maricopa", lat: 33.5297, lng: -111.9428 },
  { name: "Cave Creek", county: "Maricopa", lat: 33.8328, lng: -111.9510 },
  { name: "Carefree", county: "Maricopa", lat: 33.8203, lng: -111.9187 },
  { name: "El Mirage", county: "Maricopa", lat: 33.6131, lng: -112.3246 },
  { name: "Tolleson", county: "Maricopa", lat: 33.4500, lng: -112.2593 },
  { name: "Litchfield Park", county: "Maricopa", lat: 33.4934, lng: -112.3579 },
  { name: "Apache Junction", county: "Pinal", lat: 33.4151, lng: -111.5496 },

  // Tucson Area
  { name: "Tucson", county: "Pima", lat: 32.2226, lng: -110.9747 },
  { name: "Oro Valley", county: "Pima", lat: 32.3910, lng: -110.9665 },
  { name: "Marana", county: "Pima", lat: 32.4369, lng: -111.2251 },
  { name: "Sahuarita", county: "Pima", lat: 31.9575, lng: -110.9557 },
  { name: "Green Valley", county: "Pima", lat: 31.8542, lng: -110.9937 },
  { name: "Catalina Foothills", county: "Pima", lat: 32.2979, lng: -110.9187 },

  // Northern Arizona
  { name: "Flagstaff", county: "Coconino", lat: 35.1983, lng: -111.6513 },
  { name: "Sedona", county: "Coconino", lat: 34.8697, lng: -111.7610 },
  { name: "Prescott", county: "Yavapai", lat: 34.5400, lng: -112.4685 },
  { name: "Prescott Valley", county: "Yavapai", lat: 34.6100, lng: -112.3157 },
  { name: "Cottonwood", county: "Yavapai", lat: 34.7394, lng: -112.0090 },
  { name: "Camp Verde", county: "Yavapai", lat: 34.5636, lng: -111.8543 },
  { name: "Chino Valley", county: "Yavapai", lat: 34.7572, lng: -112.4538 },

  // Eastern Arizona
  { name: "Casa Grande", county: "Pinal", lat: 32.8795, lng: -111.7573 },
  { name: "Coolidge", county: "Pinal", lat: 32.9779, lng: -111.5173 },
  { name: "Eloy", county: "Pinal", lat: 32.7559, lng: -111.5548 },
  { name: "Florence", county: "Pinal", lat: 33.0314, lng: -111.3873 },
  { name: "San Tan Valley", county: "Pinal", lat: 33.1778, lng: -111.5268 },

  // Western Arizona
  { name: "Lake Havasu City", county: "Mohave", lat: 34.4839, lng: -114.3224 },
  { name: "Kingman", county: "Mohave", lat: 35.1894, lng: -114.0530 },
  { name: "Bullhead City", county: "Mohave", lat: 35.1359, lng: -114.5683 },

  // Southern Arizona
  { name: "Yuma", county: "Yuma", lat: 32.6927, lng: -114.6277 },
  { name: "San Luis", county: "Yuma", lat: 32.4870, lng: -114.7821 },
  { name: "Somerton", county: "Yuma", lat: 32.5962, lng: -114.7097 },

  // Other Notable Cities
  { name: "Sierra Vista", county: "Cochise", lat: 31.5455, lng: -110.2773 },
  { name: "Nogales", county: "Santa Cruz", lat: 31.3404, lng: -110.9342 },
  { name: "Show Low", county: "Navajo", lat: 34.2542, lng: -110.0298 },
  { name: "Payson", county: "Gila", lat: 34.2309, lng: -111.3251 },
];

export const DEFAULT_RADIUS_MILES = 25;

export const INDUSTRIES: Record<string, string> = {
  roofing: "Roofing",
  electricians: "Electricians",
  hvac: "HVAC",
  plumbers: "Plumbers",
  "pest-control": "Pest Control",
  solar: "Solar",
  "garage-doors": "Garage Doors",
  "custom-home-builders": "Custom Home Builders",
  "general-contractors": "General Contractors",
  "automotive-dealers": "Automotive Dealers",
  "pool-service": "Pool Service",
  "water-damage": "Water Damage",
};

export const SERVICE_AREA_PATTERNS = [
  /service\s*area/i,
  /areas?\s*(?:we\s*)?serve/i,
  /cities?\s*(?:we\s*)?serve/i,
  /we\s*serve/i,
  /serving/i,
  /coverage\s*area/i,
  /locations?/i,
];

export const PHONE_PATTERNS = [
  /(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
  /tel:([+\d-]+)/gi,
];

export const EMAIL_PATTERNS = [
  /mailto:([^\s"'<>]+@[^\s"'<>]+)/gi,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
];

export const BOOKING_PATTERNS = [
  /(book|schedule|appointment|reserv)/i,
];
