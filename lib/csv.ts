import { GenerationInput, IndustrySlug } from "@/types";
import { INDUSTRIES, DEFAULT_RADIUS_MILES } from "./constants";

/**
 * Parse CSV content into generation inputs
 * Expected columns: industry,website_url,google_maps_url,radius_miles(optional)
 */
export function parseCsv(content: string): GenerationInput[] {
  const lines = content.trim().split("\n");

  if (lines.length < 2) {
    throw new Error("CSV must contain header row and at least one data row");
  }

  // Parse header
  const header = lines[0].toLowerCase().split(",").map((h) => h.trim());

  const industryIdx = header.indexOf("industry");
  const websiteIdx = header.indexOf("website_url");
  const mapsIdx = header.indexOf("google_maps_url");
  const radiusIdx = header.indexOf("radius_miles");

  if (industryIdx === -1 || websiteIdx === -1 || mapsIdx === -1) {
    throw new Error(
      "CSV must contain columns: industry, website_url, google_maps_url"
    );
  }

  const inputs: GenerationInput[] = [];

  // Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // Skip empty lines

    const values = parseCsvLine(line);

    const industry = values[industryIdx]?.trim();
    const websiteUrl = values[websiteIdx]?.trim();
    const googleMapsUrl = values[mapsIdx]?.trim();
    const radiusMiles =
      radiusIdx !== -1 && values[radiusIdx]
        ? parseInt(values[radiusIdx].trim())
        : DEFAULT_RADIUS_MILES;

    // Validate industry
    if (!industry || !INDUSTRIES[industry]) {
      throw new Error(
        `Invalid industry "${industry}" on row ${i + 1}. Must be one of: ${Object.keys(
          INDUSTRIES
        ).join(", ")}`
      );
    }

    if (!websiteUrl || !googleMapsUrl) {
      throw new Error(`Missing required fields on row ${i + 1}`);
    }

    inputs.push({
      industry: industry as IndustrySlug,
      websiteUrl,
      googleMapsUrl,
      radiusMiles,
    });
  }

  return inputs;
}

/**
 * Parse a CSV line handling quoted values
 */
function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      // Handle escaped quotes
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current); // Add last value

  return values;
}

/**
 * Generate example CSV content
 */
export function generateExampleCsv(): string {
  return [
    "industry,website_url,google_maps_url,radius_miles",
    'roofing,https://example-roofing.com,"https://maps.google.com/?cid=123456789",25',
    'hvac,https://example-hvac.com,"https://maps.google.com/?cid=987654321",30',
  ].join("\n");
}
