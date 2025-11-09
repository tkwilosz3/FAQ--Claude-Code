import { City, PlaceData, ScrapeData } from "@/types";
import { AZ_CITIES, DEFAULT_RADIUS_MILES } from "./constants";

/**
 * Determine service area cities using scrape-first hybrid approach
 */
export function determineServiceAreas(
  placeData: PlaceData,
  scrapeData: ScrapeData,
  radiusMiles: number = DEFAULT_RADIUS_MILES
): City[] {
  // Step 1: Try to use scraped service areas if available
  if (scrapeData.serviceAreas && scrapeData.serviceAreas.length > 0) {
    const scrapedCities = filterArizonaCities(scrapeData.serviceAreas);
    if (scrapedCities.length > 0) {
      return scrapedCities;
    }
  }

  // Step 2: Fallback to radius-based geofence
  const businessLat = placeData.geometry.location.lat;
  const businessLng = placeData.geometry.location.lng;

  const nearbyCities = findCitiesWithinRadius(
    businessLat,
    businessLng,
    radiusMiles
  );

  // Always include the business city as minimum
  const businessCity = extractBusinessCity(placeData);
  if (businessCity && !nearbyCities.find((c) => c.name === businessCity.name)) {
    nearbyCities.unshift(businessCity);
  }

  return nearbyCities.length > 0
    ? nearbyCities
    : businessCity
    ? [businessCity]
    : [];
}

/**
 * Filter list of city names to only Arizona cities from our list
 */
function filterArizonaCities(cityNames: string[]): City[] {
  const normalized = cityNames.map((name) =>
    name
      .trim()
      .toLowerCase()
      .replace(/,.*$/, "")
  ); // Remove state suffix if present

  const matched: City[] = [];
  const seen = new Set<string>();

  for (const cityName of normalized) {
    const city = AZ_CITIES.find((c) => c.name.toLowerCase() === cityName);
    if (city && !seen.has(city.name)) {
      matched.push(city);
      seen.add(city.name);
    }
  }

  return matched;
}

/**
 * Find cities within radius using Haversine distance
 */
function findCitiesWithinRadius(
  lat: number,
  lng: number,
  radiusMiles: number
): City[] {
  const cities: City[] = [];

  for (const city of AZ_CITIES) {
    const distance = haversineDistance(lat, lng, city.lat, city.lng);
    if (distance <= radiusMiles) {
      cities.push(city);
    }
  }

  // Sort by distance
  cities.sort((a, b) => {
    const distA = haversineDistance(lat, lng, a.lat, a.lng);
    const distB = haversineDistance(lat, lng, b.lat, b.lng);
    return distA - distB;
  });

  return cities;
}

/**
 * Extract the business city from place data
 */
function extractBusinessCity(placeData: PlaceData): City | null {
  const components = placeData.address_components || [];

  const cityName =
    components.find((c) => c.types.includes("locality"))?.long_name ||
    components.find((c) => c.types.includes("sublocality"))?.long_name;

  if (!cityName) return null;

  // Find matching city in our AZ list
  const city = AZ_CITIES.find(
    (c) => c.name.toLowerCase() === cityName.toLowerCase()
  );

  // If not in our list, create a new city entry with place coords
  if (!city) {
    return {
      name: cityName,
      lat: placeData.geometry.location.lat,
      lng: placeData.geometry.location.lng,
    };
  }

  return city;
}

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in miles
 */
function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 3959; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Convert degrees to radians
 */
function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
