import * as cheerio from "cheerio";
import {
  SERVICE_AREA_PATTERNS,
  PHONE_PATTERNS,
  EMAIL_PATTERNS,
  BOOKING_PATTERNS,
} from "./constants";
import { ScrapeData } from "@/types";

/**
 * Scrape website for business data
 */
export async function scrapeWebsite(url: string): Promise<ScrapeData> {
  try {
    // Ensure URL has protocol
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      console.warn(`Failed to fetch ${url}: ${response.status}`);
      return {};
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const data: ScrapeData = {};

    // Extract booking URL
    data.bookingUrl = extractBookingUrl($);

    // Extract email
    data.email = extractEmail($, html);

    // Extract phone
    data.phone = extractPhone($, html);

    // Extract service areas
    data.serviceAreas = extractServiceAreas($);

    // Extract logo
    data.logoUrl = extractLogo($, url);

    return data;
  } catch (error) {
    console.error("Error scraping website:", error);
    return {};
  }
}

/**
 * Extract booking/appointment URL
 */
function extractBookingUrl($: cheerio.CheerioAPI): string | undefined {
  // Look for links with booking-related text or hrefs
  const bookingLink = $("a")
    .filter((_, el) => {
      const $el = $(el);
      const href = $el.attr("href") || "";
      const text = $el.text().toLowerCase();
      const classes = $el.attr("class") || "";
      const id = $el.attr("id") || "";

      return (
        BOOKING_PATTERNS.some((p) => p.test(href)) ||
        BOOKING_PATTERNS.some((p) => p.test(text)) ||
        BOOKING_PATTERNS.some((p) => p.test(classes)) ||
        BOOKING_PATTERNS.some((p) => p.test(id))
      );
    })
    .first()
    .attr("href");

  if (bookingLink && !bookingLink.startsWith("tel:")) {
    // Make absolute URL if relative
    if (bookingLink.startsWith("/") || !bookingLink.startsWith("http")) {
      return undefined; // Return undefined for relative URLs - we'd need base URL to resolve
    }
    return bookingLink;
  }

  return undefined;
}

/**
 * Extract email address
 */
function extractEmail(
  $: cheerio.CheerioAPI,
  html: string
): string | undefined {
  // Check for mailto links first
  const mailtoLink = $('a[href^="mailto:"]').first().attr("href");
  if (mailtoLink) {
    const match = mailtoLink.match(/mailto:([^\s?]+)/i);
    if (match) return match[1];
  }

  // Search in page text
  for (const pattern of EMAIL_PATTERNS) {
    const match = html.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return undefined;
}

/**
 * Extract phone number
 */
function extractPhone(
  $: cheerio.CheerioAPI,
  html: string
): string | undefined {
  // Check for tel links first
  const telLink = $('a[href^="tel:"]').first().attr("href");
  if (telLink) {
    const match = telLink.match(/tel:([+\d-().\s]+)/i);
    if (match) return normalizePhone(match[1]);
  }

  // Search in page text
  for (const pattern of PHONE_PATTERNS) {
    const match = html.match(pattern);
    if (match && match[0]) {
      return normalizePhone(match[0]);
    }
  }

  return undefined;
}

/**
 * Extract service areas
 */
function extractServiceAreas($: cheerio.CheerioAPI): string[] | undefined {
  const areas: Set<string> = new Set();

  // Find sections with service area keywords
  $("*").each((_, el) => {
    const $el = $(el);
    const text = $el.text();
    const id = $el.attr("id") || "";
    const classes = $el.attr("class") || "";
    const heading = $el.find("h1, h2, h3, h4, h5, h6").first().text();

    // Check if this section is about service areas
    const isServiceSection = SERVICE_AREA_PATTERNS.some(
      (p) => p.test(text) || p.test(id) || p.test(classes) || p.test(heading)
    );

    if (isServiceSection) {
      // Extract from lists
      $el.find("li").each((_, li) => {
        const cityText = $(li).text().trim();
        if (cityText && cityText.length < 50) {
          // Reasonable city name length
          areas.add(titleCase(cityText));
        }
      });

      // Extract from comma-separated text
      const contentText = $el
        .clone()
        .find("script, style")
        .remove()
        .end()
        .text();
      const parts = contentText.split(/[,•·|]/);
      parts.forEach((part) => {
        const cleaned = part.trim();
        // Only add if it looks like a city name (reasonable length, no URLs, etc.)
        if (
          cleaned &&
          cleaned.length > 2 &&
          cleaned.length < 50 &&
          !cleaned.includes("http") &&
          !cleaned.includes("www") &&
          /^[a-zA-Z\s-]+$/.test(cleaned)
        ) {
          areas.add(titleCase(cleaned));
        }
      });
    }
  });

  return areas.size > 0 ? Array.from(areas) : undefined;
}

/**
 * Extract logo URL
 */
function extractLogo(
  $: cheerio.CheerioAPI,
  baseUrl: string
): string | undefined {
  // Look for images with logo in alt or class
  const logoImg = $("img")
    .filter((_, el) => {
      const $el = $(el);
      const alt = ($el.attr("alt") || "").toLowerCase();
      const classes = ($el.attr("class") || "").toLowerCase();
      const id = ($el.attr("id") || "").toLowerCase();

      return (
        alt.includes("logo") || classes.includes("logo") || id.includes("logo")
      );
    })
    .first()
    .attr("src");

  if (logoImg) {
    // Make absolute URL if relative
    if (logoImg.startsWith("/")) {
      try {
        const base = new URL(baseUrl);
        return base.origin + logoImg;
      } catch (e) {
        return undefined;
      }
    }
    return logoImg;
  }

  return undefined;
}

/**
 * Normalize phone to E.164 format
 */
function normalizePhone(phone: string): string {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, "");

  // Ensure it starts with 1 for US numbers
  if (digits.length === 10) {
    return "+1" + digits;
  } else if (digits.length === 11 && digits.startsWith("1")) {
    return "+" + digits;
  }

  return phone; // Return as-is if can't normalize
}

/**
 * Title case a string
 */
function titleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
