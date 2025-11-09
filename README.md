# Mainstay FAQ Builder

Generate CRO-optimized, standalone HTML landing pages for Arizona service businesses using industry-specific FAQs combined with business data from Google Places and website scraping.

## Overview

The Mainstay FAQ Builder is an internal tool that creates fully self-contained HTML FAQ pages optimized for conversion. Each page is designed to be pasted into WordPress as a Custom HTML block, with inline CSS and JavaScript and embedded structured FAQ data.

### Key Features

- **Single Job Mode**: Generate pages for one business at a time with live preview
- **Bulk CSV Mode**: Process multiple businesses and download a ZIP file
- **Google Places Integration**: Pull business name, address, phone, hours, and ratings
- **Website Scraping**: Extract email, booking URL, logo, and service areas
- **Smart Geofencing**: Scrape-first hybrid approach for service area determination
- **12 Industry Templates**: Pre-built FAQ content for common service industries
- **No Database Required**: File-based system with templates in the repository

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Scraping**: Cheerio for server-side HTML parsing
- **APIs**: Google Places API (server-side only)
- **Packaging**: JSZip for bulk downloads
- **Deployment**: Vercel-ready

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the project root:

```bash
GOOGLE_MAPS_API_KEY=your_actual_api_key_here
```

**Getting a Google Maps API Key:**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Places API
4. Create credentials (API Key)
5. Restrict the key to Places API for security

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Usage

### Single Job Mode

1. Navigate to the home page
2. Select an industry from the dropdown
3. Enter the business website URL
4. Paste the Google Maps Place URL
   - Right-click on the business in Google Maps
   - Click "Share" → "Copy link"
5. Optionally adjust the radius (default: 25 miles)
6. Click "Generate Pages"
7. Preview the first city page
8. Download individual or all city pages

### Bulk CSV Mode

1. Navigate to `/bulk`
2. Download the example CSV template
3. Fill in your business data with these columns:
   - `industry` (required): Industry slug (see list below)
   - `website_url` (required): Business website URL
   - `google_maps_url` (required): Google Maps Place URL
   - `radius_miles` (optional): Service area radius (default: 25)
4. Upload your CSV file
5. Review the parsed summary
6. Click "Generate All Pages"
7. Download the ZIP file containing all generated HTML pages

### CSV Example

```csv
industry,website_url,google_maps_url,radius_miles
roofing,https://example-roofing.com,"https://maps.google.com/?cid=123456789",25
hvac,https://example-hvac.com,"https://maps.google.com/?cid=987654321",30
electricians,https://example-electric.com,"https://maps.google.com/?cid=456789123",20
```

## Supported Industries

- `roofing` - Roofing
- `electricians` - Electricians
- `hvac` - HVAC
- `plumbers` - Plumbers
- `pest-control` - Pest Control
- `solar` - Solar
- `garage-doors` - Garage Doors
- `custom-home-builders` - Custom Home Builders
- `general-contractors` - General Contractors
- `automotive-dealers` - Automotive Dealers
- `pool-service` - Pool Service
- `water-damage` - Water Damage

## How It Works

### Data Flow

1. **Places API Call**: Fetch business details from Google Maps
2. **Website Scraping**: Extract email, booking URL, logo, and service areas
3. **Geofencing**: Determine service cities (scrape-first, then radius fallback)
4. **Token Building**: Combine all data into a token map
5. **HTML Generation**: For each city, merge tokens with industry FAQ template
6. **Output**: Standalone HTML files with inline CSS, JS, and FAQ JSON

### Token Precedence Rules

| Token | Source Priority |
|-------|----------------|
| `BUSINESS_NAME` | Places.name |
| `BUSINESS_URL` | Input website URL → Places.website |
| `BUSINESS_PHONE` | Places.formatted_phone_number → Scraped phone |
| `BUSINESS_EMAIL` | Scraped email → `leads@{domain}` |
| `ADDRESS` | Places.formatted_address |
| `HOURS_BADGE` | Places.opening_hours |
| `BOOKING_URL` | Scraped booking URL → TEL_LINK fallback |
| `SERVICE_AREAS` | Scraped areas (filtered to AZ) → Radius expansion |

### Geofencing Logic

**Scrape-First Hybrid Approach:**

1. **Step 1**: Attempt to scrape service areas from the website
   - Look for sections with keywords: "Service Areas", "Areas We Serve", "Cities"
   - Extract city names from lists or comma-separated text
   - Filter to Arizona cities only
2. **Step 2**: If scraping yields no results, use radius-based expansion
   - Calculate Haversine distance from business location
   - Include all Arizona cities within the specified radius
   - Always include the business city as a minimum
3. **Step 3**: Deduplicate and title-case city names

## Project Structure

```
/
├── app/
│   ├── page.tsx                    # Single job UI
│   ├── bulk/page.tsx               # Bulk CSV UI
│   ├── layout.tsx                  # Root layout
│   └── api/
│       ├── places/route.ts         # Places API proxy
│       └── generate/route.ts       # HTML generation endpoint
├── lib/
│   ├── places.ts                   # Places API integration
│   ├── scrape.ts                   # Website scraper
│   ├── geofence.ts                 # Service area logic
│   ├── tokens.ts                   # Token mapping
│   ├── render.ts                   # HTML builder
│   ├── csv.ts                      # CSV parser
│   └── constants.ts                # AZ cities, patterns
├── templates/
│   ├── skeleton.html               # HTML skeleton
│   └── faqs/
│       └── roofing.json            # Industry FAQ templates
├── types/
│   └── index.d.ts                  # TypeScript types
├── tests/
│   └── acceptance.spec.ts          # Acceptance tests
├── .env.local.example              # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## Adding New Industries

1. Create a new FAQ JSON file in `templates/faqs/{industry-slug}.json`
2. Follow the structure of `roofing.json`:
   ```json
   {
     "industry": "Industry Name",
     "closing_line": "Call {{BUSINESS_PHONE}}...",
     "categories": [
       {
         "name": "Category Name",
         "sections": [
           {
             "group": "Section Name",
             "faqs": [
               {
                 "q": "Question?",
                 "intro": "Intro paragraph",
                 "bullets": ["Point 1", "Point 2"]
               }
             ]
           }
         ]
       }
     ]
   }
   ```
3. Add the industry to `lib/constants.ts` in the `INDUSTRIES` object
4. The new industry will appear in the dropdown automatically

## Customizing the HTML Template

The HTML skeleton is located at `templates/skeleton.html`. You can modify:

- **CSS**: Inline styles in the `<style>` tag
- **Layout**: HTML structure
- **JavaScript**: Client-side logic for token replacement and FAQ rendering

**Available Tokens:**

All tokens follow the pattern `{{TOKEN_NAME}}` and are replaced server-side and client-side:

- `{{BUSINESS_NAME}}`, `{{BUSINESS_URL}}`, `{{BUSINESS_PHONE}}`
- `{{BUSINESS_EMAIL}}`, `{{BUSINESS_DOMAIN}}`
- `{{ADDRESS}}`, `{{CITY}}`, `{{STATE}}`, `{{ZIP}}`
- `{{HOURS_BADGE}}`, `{{RATING}}`, `{{RATING_COUNT}}`
- `{{TEL_LINK}}`, `{{SMS_LINK}}`, `{{BOOK_LINK}}`
- `{{LOGO_URL}}`, `{{INDUSTRY}}`, `{{SERVICE_AREAS}}`

## Testing

Run the acceptance tests:

```bash
npm test
```

The test suite validates:

1. No unreplaced `{{TOKEN}}` patterns remain
2. Correct H1 format: `<Industry> in <City>, AZ`
3. Action links work (Call, Text, Book)
4. Service areas include business city at minimum
5. Booking link falls back to tel link when missing
6. Email falls back to `leads@{domain}`
7. Generated HTML is standalone (no external assets)
8. FAQ JSON is embedded correctly

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variable:
   - `GOOGLE_MAPS_API_KEY`: Your Google Maps API key
4. Deploy

### Manual Deployment

```bash
npm run build
npm start
```

## Output Usage

### WordPress Integration

1. Generate your HTML page(s)
2. Download the HTML file
3. In WordPress, create a new page
4. Add a "Custom HTML" block
5. Paste the entire HTML content
6. Publish

The page is fully self-contained and will work immediately.

## Troubleshooting

### "Could not find place from URL"

- Ensure the Google Maps URL includes `place_id` or `cid` parameter
- Try copying the link directly from Google Maps Share feature
- Verify your API key has Places API enabled

### "Failed to fetch website"

- Check that the website URL is accessible
- Some sites block scrapers - this is expected
- The generator will still work with Places data alone

### No Service Areas Found

- If website scraping fails to find service areas, radius expansion is used
- Increase the radius to include more cities
- Verify the business city is in the `AZ_CITIES` list in `constants.ts`

### Missing FAQ Content

- Ensure the industry slug exactly matches a file in `templates/faqs/`
- Check the JSON file is valid (use a JSON validator)
- Add missing industries by creating new FAQ JSON files

## API Reference

### POST /api/places

Proxy for Google Places API.

**Request:**
```json
{
  "googleMapsUrl": "https://maps.google.com/?cid=123456789"
}
```

**Response:**
```json
{
  "name": "Business Name",
  "formatted_address": "123 Main St, Phoenix, AZ",
  "formatted_phone_number": "(602) 555-1234",
  ...
}
```

### POST /api/generate

Generate HTML pages.

**Single Job Request:**
```json
{
  "industry": "roofing",
  "websiteUrl": "https://example.com",
  "googleMapsUrl": "https://maps.google.com/?cid=123",
  "radiusMiles": 25,
  "single": true
}
```

**Bulk Request:**
```json
{
  "jobs": [
    {
      "industry": "roofing",
      "websiteUrl": "https://example.com",
      "googleMapsUrl": "https://maps.google.com/?cid=123",
      "radiusMiles": 25
    }
  ]
}
```

## License

Internal use only.

## Support

For issues or questions, contact the development team.
