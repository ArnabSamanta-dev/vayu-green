import { NextRequest, NextResponse } from "next/server";
import { searchIndianLocations } from "@/lib/aqi";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    if (query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results = await searchIndianLocations(query);
    return NextResponse.json({ results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Location search failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
