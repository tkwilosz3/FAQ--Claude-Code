import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { GenerationInput, City } from "@/types";
import { getPlaceDetailsFromUrl } from "@/lib/places";
import { scrapeWebsite } from "@/lib/scrape";
import { determineServiceAreas } from "@/lib/geofence";
import { buildTokenMap } from "@/lib/tokens";
import { buildHtml, loadIndustryFaq } from "@/lib/render";
import { INDUSTRIES, DEFAULT_RADIUS_MILES } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobs, single } = body;

    if (single) {
      // Single job mode
      const input: GenerationInput = body;
      const result = await processJob(input);

      if (result.outputs.length === 0) {
        return NextResponse.json(
          { error: "No cities found for service area" },
          { status: 400 }
        );
      }

      // Return first city HTML for preview
      return NextResponse.json({
        html: result.outputs[0].html,
        cities: result.outputs.map((o) => o.city),
        outputs: result.outputs,
      });
    } else if (jobs && Array.isArray(jobs)) {
      // Bulk mode
      const zip = new JSZip();

      for (const job of jobs) {
        const result = await processJob(job);

        // Add each city page to zip
        for (const output of result.outputs) {
          const filename = `${job.industry}-${slugify(output.city)}-az.html`;
          zip.file(filename, output.html);
        }
      }

      // Generate ZIP
      const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

      return new NextResponse(zipBuffer, {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": "attachment; filename=faq-pages.zip",
        },
      });
    } else {
      return NextResponse.json(
        { error: "Invalid request format" },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: error.message || "Generation failed" },
      { status: 500 }
    );
  }
}

/**
 * Process a single generation job
 */
async function processJob(input: GenerationInput) {
  const {
    industry,
    websiteUrl,
    googleMapsUrl,
    radiusMiles = DEFAULT_RADIUS_MILES,
  } = input;

  // Step 1: Get place data
  const placeData = await getPlaceDetailsFromUrl(googleMapsUrl);

  // Step 2: Scrape website
  const scrapeData = await scrapeWebsite(websiteUrl);

  // Step 3: Determine service areas
  const serviceCities = determineServiceAreas(placeData, scrapeData, radiusMiles);

  // Step 4: Load industry FAQ
  const faqData = loadIndustryFaq(industry);

  // Step 5: Generate HTML for each city
  const outputs = serviceCities.map((targetCity) => {
    const tokens = buildTokenMap(
      placeData,
      scrapeData,
      websiteUrl,
      targetCity,
      serviceCities,
      INDUSTRIES[industry] || industry
    );

    const html = buildHtml({
      industry: INDUSTRIES[industry] || industry,
      tokens,
      faqsJson: faqData,
      targetCity,
    });

    return { city: targetCity.name, html };
  });

  return { outputs };
}

/**
 * Convert string to URL-safe slug
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}
