import { PlaceData } from "@/types";

/**
 * Extract place_id from Google Maps URL
 * Handles various URL formats including place_id parameter and cid
 */
export function extractPlaceIdFromMapsUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);

    // Check for place_id in query params
    const placeId = urlObj.searchParams.get("place_id");
    if (placeId) {
      return placeId;
    }

    // Check if place_id is embedded in path
    const placeIdMatch = url.match(/place_id[=:]([^&\/\s]+)/i);
    if (placeIdMatch) {
      return placeIdMatch[1];
    }

    // For cid or other formats, we'll rely on findplacefromtext
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Get place details from Google Places API
 * If no place_id found, uses findplacefromtext first
 */
export async function getPlaceDetailsFromUrl(
  googleMapsUrl: string
): Promise<PlaceData> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_MAPS_API_KEY not configured");
  }

  let placeId = extractPlaceIdFromMapsUrl(googleMapsUrl);

  // If no place_id, try to find it using the URL as input
  if (!placeId) {
    const findUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(
      googleMapsUrl
    )}&inputtype=textquery&fields=place_id&key=${apiKey}`;

    const findResponse = await fetch(findUrl);
    const findData = await findResponse.json();

    if (
      findData.status !== "OK" ||
      !findData.candidates ||
      findData.candidates.length === 0
    ) {
      throw new Error(
        `Could not find place from URL. Status: ${findData.status}`
      );
    }

    placeId = findData.candidates[0].place_id;
  }

  // Now get detailed info
  const fields = [
    "name",
    "formatted_address",
    "address_components",
    "formatted_phone_number",
    "international_phone_number",
    "geometry",
    "opening_hours",
    "website",
    "rating",
    "user_ratings_total",
  ].join(",");

  const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&key=${apiKey}`;

  const detailsResponse = await fetch(detailsUrl);
  const detailsData = await detailsResponse.json();

  if (detailsData.status !== "OK" || !detailsData.result) {
    throw new Error(
      `Could not get place details. Status: ${detailsData.status}`
    );
  }

  return detailsData.result as PlaceData;
}

/**
 * Extract city, state, zip from address components
 */
export function extractAddressComponents(placeData: PlaceData): {
  city: string;
  state: string;
  zip: string;
} {
  const components = placeData.address_components || [];

  const city =
    components.find((c) => c.types.includes("locality"))?.long_name ||
    components.find((c) => c.types.includes("sublocality"))?.long_name ||
    "";

  const state =
    components.find((c) => c.types.includes("administrative_area_level_1"))
      ?.short_name || "";

  const zip =
    components.find((c) => c.types.includes("postal_code"))?.long_name || "";

  return { city, state, zip };
}
