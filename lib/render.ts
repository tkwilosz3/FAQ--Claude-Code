import { readFileSync } from "fs";
import { join } from "path";
import { TokenMap, FAQData, City } from "@/types";
import { replaceTokens, replaceTokensDeep } from "./tokens";

/**
 * Build standalone HTML page for a specific city
 */
export function buildHtml(params: {
  industry: string;
  tokens: TokenMap;
  faqsJson: FAQData;
  targetCity: City;
}): string {
  const { tokens, faqsJson } = params;

  // Load skeleton template
  const skeletonPath = join(process.cwd(), "templates", "skeleton.html");
  let html = readFileSync(skeletonPath, "utf-8");

  // Deep replace tokens in FAQ data (especially closing_line)
  const processedFaqData = replaceTokensDeep(faqsJson, tokens);

  // Serialize tokens for client-side injection
  const tokensJson = JSON.stringify(tokens, null, 0);

  // Replace the {{TOKENS_JSON}} placeholder
  html = html.replace("{{TOKENS_JSON}}", tokensJson);

  // Inject FAQ data into script tag
  const faqDataJson = JSON.stringify(processedFaqData, null, 0);
  html = html.replace(
    '<script type="application/json" id="faqs-data">{}',
    `<script type="application/json" id="faqs-data">${faqDataJson}`
  );

  // Replace all remaining tokens in HTML
  html = replaceTokens(html, tokens);

  return html;
}

/**
 * Load FAQ JSON for an industry
 */
export function loadIndustryFaq(industrySlug: string): FAQData {
  try {
    const faqPath = join(
      process.cwd(),
      "templates",
      "faqs",
      `${industrySlug}.json`
    );
    const content = readFileSync(faqPath, "utf-8");
    return JSON.parse(content) as FAQData;
  } catch (error) {
    console.error(`Failed to load FAQ for ${industrySlug}:`, error);
    // Return minimal fallback
    return {
      industry: industrySlug,
      closing_line:
        "Call {{BUSINESS_PHONE}} or visit {{BUSINESS_URL}} to learn more.",
      categories: [],
    };
  }
}
