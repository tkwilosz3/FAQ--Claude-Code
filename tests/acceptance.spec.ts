import { describe, it, expect } from "@jest/globals";
import { buildTokenMap } from "@/lib/tokens";
import { buildHtml, loadIndustryFaq } from "@/lib/render";
import { parseCsv } from "@/lib/csv";
import { determineServiceAreas } from "@/lib/geofence";
import { PlaceData, ScrapeData, City } from "@/types";

describe("Mainstay FAQ Builder Acceptance Tests", () => {
  const mockPlaceData: PlaceData = {
    name: "Test Roofing Co",
    formatted_address: "123 Main St, Phoenix, AZ 85001",
    address_components: [
      { long_name: "Phoenix", short_name: "Phoenix", types: ["locality"] },
      {
        long_name: "Arizona",
        short_name: "AZ",
        types: ["administrative_area_level_1"],
      },
      { long_name: "85001", short_name: "85001", types: ["postal_code"] },
    ],
    formatted_phone_number: "(602) 555-1234",
    website: "https://testroofing.com",
    geometry: {
      location: { lat: 33.4484, lng: -112.074 },
    },
    rating: 4.8,
    user_ratings_total: 150,
  };

  const mockScrapeData: ScrapeData = {
    email: "info@testroofing.com",
    bookingUrl: "https://testroofing.com/book",
    serviceAreas: ["Phoenix", "Scottsdale", "Mesa"],
  };

  const mockServiceCities: City[] = [
    { name: "Phoenix", lat: 33.4484, lng: -112.074 },
    { name: "Scottsdale", lat: 33.4942, lng: -111.9261 },
    { name: "Mesa", lat: 33.4152, lng: -111.8315 },
  ];

  it("should generate HTML with no unreplaced tokens", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    const faqData = loadIndustryFaq("roofing");
    const html = buildHtml({
      industry: "Roofing",
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    // Check that no {{...}} tokens remain
    const tokenPattern = /\{\{[A-Z_]+\}\}/g;
    const matches = html.match(tokenPattern);

    expect(matches).toBeNull();
  });

  it("should have correct H1 format", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    const faqData = loadIndustryFaq("roofing");
    const html = buildHtml({
      industry: "Roofing",
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    expect(html).toContain("<h1>Roofing in Phoenix, AZ</h1>");
  });

  it("should include correct action links", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    const faqData = loadIndustryFaq("roofing");
    const html = buildHtml({
      industry: "Roofing",
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    // Check for tel link
    expect(html).toContain('href="tel:+16025551234"');

    // Check for SMS link
    expect(html).toContain('href="sms:+16025551234');

    // Check for booking link
    expect(html).toContain("https://testroofing.com/book");
  });

  it("should include service areas in tokens", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    expect(tokens.SERVICE_AREAS).toBe("Phoenix|Scottsdale|Mesa");
  });

  it("should fallback booking link to tel link when no booking URL", () => {
    const scrapeDataNoBooking: ScrapeData = {
      ...mockScrapeData,
      bookingUrl: undefined,
    };

    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      scrapeDataNoBooking,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    expect(tokens.BOOK_LINK).toBe(tokens.TEL_LINK);
    expect(tokens.BOOK_LINK).toContain("tel:");
  });

  it("should fallback email to leads@domain", () => {
    const scrapeDataNoEmail: ScrapeData = {
      ...mockScrapeData,
      email: undefined,
    };

    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      scrapeDataNoEmail,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    expect(tokens.BUSINESS_EMAIL).toBe("leads@testroofing.com");
  });

  it("should parse CSV correctly", () => {
    const csvContent = `industry,website_url,google_maps_url,radius_miles
roofing,https://example.com,https://maps.google.com/?cid=123,25
hvac,https://example2.com,https://maps.google.com/?cid=456,30`;

    const jobs = parseCsv(csvContent);

    expect(jobs).toHaveLength(2);
    expect(jobs[0].industry).toBe("roofing");
    expect(jobs[0].radiusMiles).toBe(25);
    expect(jobs[1].industry).toBe("hvac");
    expect(jobs[1].radiusMiles).toBe(30);
  });

  it("should include business city at minimum in service areas", () => {
    const serviceCities = determineServiceAreas(
      mockPlaceData,
      { serviceAreas: [] }, // Empty scrape
      5 // Small radius
    );

    expect(serviceCities.length).toBeGreaterThan(0);
    expect(serviceCities.some((c) => c.name === "Phoenix")).toBe(true);
  });

  it("should prefer scraped service areas over radius", () => {
    const serviceCities = determineServiceAreas(
      mockPlaceData,
      mockScrapeData,
      100 // Large radius
    );

    // Should use scraped areas (Phoenix, Scottsdale, Mesa)
    expect(serviceCities.length).toBe(3);
    expect(serviceCities.map((c) => c.name)).toEqual([
      "Phoenix",
      "Scottsdale",
      "Mesa",
    ]);
  });

  it("should generate standalone HTML with inline CSS and JS", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    const faqData = loadIndustryFaq("roofing");
    const html = buildHtml({
      industry: "Roofing",
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    // Should be standalone
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("<style>");
    expect(html).toContain("<script>");

    // Should NOT have external references
    expect(html).not.toContain('<link rel="stylesheet"');
    expect(html).not.toContain('<script src=');
  });

  it("should embed FAQ JSON in script tag", () => {
    const targetCity = mockServiceCities[0];

    const tokens = buildTokenMap(
      mockPlaceData,
      mockScrapeData,
      "https://testroofing.com",
      targetCity,
      mockServiceCities,
      "Roofing"
    );

    const faqData = loadIndustryFaq("roofing");
    const html = buildHtml({
      industry: "Roofing",
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    expect(html).toContain('id="faqs-data"');
    expect(html).toContain('"industry":"Roofing"');
  });
});
