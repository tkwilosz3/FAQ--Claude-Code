import { NextRequest, NextResponse } from "next/server";
import { getPlaceDetailsFromUrl } from "@/lib/places";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { googleMapsUrl } = body;

    if (!googleMapsUrl) {
      return NextResponse.json(
        { error: "googleMapsUrl is required" },
        { status: 400 }
      );
    }

    const placeData = await getPlaceDetailsFromUrl(googleMapsUrl);

    return NextResponse.json(placeData);
  } catch (error: any) {
    console.error("Places API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch place data" },
      { status: 500 }
    );
  }
}
