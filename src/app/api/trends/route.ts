import { NextResponse } from "next/server";
import { fetchLiveAqi } from "@/lib/aqi";
import { PRESET_LOCATIONS } from "@/lib/locations";
import { LiveAqiData } from "@/lib/types";

export async function GET() {
  const targetLocations = PRESET_LOCATIONS.slice(0, 8);

  const settled = await Promise.allSettled(
    targetLocations.map((loc) => fetchLiveAqi(loc))
  );

  const trends: Array<{ locationId: string; data: LiveAqiData }> = [];

  settled.forEach((result, idx) => {
    if (result.status === "fulfilled") {
      trends.push({
        locationId: targetLocations[idx].id,
        data: result.value,
      });
    }
  });

  if (trends.length === 0) {
    return NextResponse.json(
      { error: "Unable to load live city air trends right now." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      trends,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
