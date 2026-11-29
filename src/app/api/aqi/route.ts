import { NextRequest, NextResponse } from "next/server";
import { fetchLiveAqi } from "@/lib/aqi";
import { PRESET_LOCATIONS } from "@/lib/locations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const locationId = searchParams.get("locationId");

    let target: {
      name: string;
      area: string;
      state: string;
      latitude: number;
      longitude: number;
    } | null = null;

    if (locationId) {
      const preset = PRESET_LOCATIONS.find((loc) => loc.id === locationId);
      if (!preset) {
        return NextResponse.json(
          { error: `Unknown preset locationId: ${locationId}` },
          { status: 400 }
        );
      }
      target = preset;
    } else {
      const lat = Number(searchParams.get("lat"));
      const lon = Number(searchParams.get("lon"));
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 ||
        lat > 90 ||
        lon < -180 ||
        lon > 180
      ) {
        return NextResponse.json(
          {
            error:
              "Provide either a valid locationId or numeric lat/lon coordinates.",
          },
          { status: 400 }
        );
      }

      target = {
        name: searchParams.get("name") || "Custom Location",
        area: searchParams.get("area") || "India",
        state: searchParams.get("state") || "India",
        latitude: lat,
        longitude: lon,
      };
    }

    const liveData = await fetchLiveAqi(target);
    return NextResponse.json(liveData, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch live air quality data.";
    return NextResponse.json(
      {
        error: message,
        hint: "Live AQI data could not be retrieved from the upstream API. No simulated values were substituted.",
      },
      { status: 502 }
    );
  }
}
