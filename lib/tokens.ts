import { PlaceData, ScrapeData, TokenMap, City } from "@/types";
import { extractAddressComponents } from "./places";

/**
 * Build token map from place and scrape data
 */
export function buildTokenMap(
  placeData: PlaceData,
  scrapeData: ScrapeData,
  websiteUrl: string,
  targetCity: City,
  serviceCities: City[],
  industry: string
): TokenMap {
  const { city, state, zip } = extractAddressComponents(placeData);

  // Extract domain from website URL
  const domain = extractDomain(websiteUrl);

  // Business name - use Places name unless it looks generic
  const businessName = placeData.name || domain || "Business";

  // Phone - prefer Places, fallback to scrape
  const rawPhone =
    placeData.formatted_phone_number ||
    placeData.international_phone_number ||
    scrapeData.phone ||
    "";

  const normalizedPhone = normalizePhoneForLinks(rawPhone);
  const displayPhone = placeData.formatted_phone_number || rawPhone;

  // Email - scrape first, fallback to leads@domain
  const email = scrapeData.email || `leads@${domain}`;

  // Booking URL - scrape first
  const bookingUrl = scrapeData.bookingUrl || "";

  // Hours badge
  const hoursBadge = formatHoursBadge(placeData.opening_hours?.weekday_text);

  // Service areas - pipe-separated list
  const serviceAreas = serviceCities.map((c) => c.name).join("|");

  // Build links
  const telLink = normalizedPhone ? `tel:${normalizedPhone}` : "#";
  const smsLink = normalizedPhone
    ? `sms:${normalizedPhone}?body=I'd like to request service.`
    : "#";
  const bookLink = bookingUrl || telLink;

  // Logo
  const logoUrl = scrapeData.logoUrl || "";

  return {
    BUSINESS_NAME: businessName,
    BUSINESS_URL: websiteUrl || placeData.website || "",
    BUSINESS_PHONE: displayPhone,
    BUSINESS_PHONE_DIAL: normalizedPhone,
    BUSINESS_EMAIL: email,
    BUSINESS_DOMAIN: domain,
    ADDRESS: placeData.formatted_address || "",
    CITY: targetCity.name,
    STATE: state,
    ZIP: zip,
    HOURS_BADGE: hoursBadge,
    BOOKING_URL: bookingUrl,
    RATING: placeData.rating?.toString() || "5.0",
    RATING_COUNT: placeData.user_ratings_total?.toString() || "0",
    LAT: placeData.geometry.location.lat.toString(),
    LNG: placeData.geometry.location.lng.toString(),
    SERVICE_AREAS: serviceAreas,
    TEL_LINK: telLink,
    SMS_LINK: smsLink,
    BOOK_LINK: bookLink,
    LOGO_URL: logoUrl,
    INDUSTRY: industry,
  };
}

/**
 * Normalize phone number for tel: links (E.164 format)
 */
function normalizePhoneForLinks(phone: string): string {
  if (!phone) return "";

  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, "");

  // Ensure it starts with +1 for US numbers
  if (digits.length === 10) {
    return `+1${digits}`;
  } else if (digits.length === 11 && digits.startsWith("1")) {
    return `+${digits}`;
  }

  return phone; // Return as-is if can't normalize
}

/**
 * Extract domain from URL
 */
function extractDomain(url: string): string {
  try {
    // Add protocol if missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, "");
  } catch (e) {
    return url.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
  }
}

/**
 * Format hours badge from weekday_text array
 */
function formatHoursBadge(weekdayText?: string[]): string {
  if (!weekdayText || weekdayText.length === 0) {
    return "Call for hours";
  }

  // Find today's hours
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const today = days[new Date().getDay()];

  const todayHours = weekdayText.find((h) => h.startsWith(today));
  if (todayHours) {
    // Remove day name prefix
    return todayHours.replace(/^[^:]+:\s*/, "");
  }

  // Fallback to first entry
  return weekdayText[0].replace(/^[^:]+:\s*/, "");
}

/**
 * Replace tokens in a string
 */
export function replaceTokens(text: string, tokens: TokenMap): string {
  return text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    return tokens[key as keyof TokenMap] || match;
  });
}

/**
 * Deep replace tokens in an object (recursive)
 */
export function replaceTokensDeep<T>(obj: T, tokens: TokenMap): T {
  if (typeof obj === "string") {
    return replaceTokens(obj, tokens) as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => replaceTokensDeep(item, tokens)) as T;
  }

  if (obj && typeof obj === "object") {
    const result: any = {};
    for (const key in obj) {
      result[key] = replaceTokensDeep((obj as any)[key], tokens);
    }
    return result as T;
  }

  return obj;
}
