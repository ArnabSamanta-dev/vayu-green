import { calculateCpCbNaqi } from "./naqi";
import { IndianLocation, LiveAqiData, PollutantMetrics } from "./types";

interface OpenMeteoAirQualityResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  current?: {
    time: string;
    us_aqi?: number | null;
    pm10?: number | null;
    pm2_5?: number | null;
    carbon_monoxide?: number | null;
    nitrogen_dioxide?: number | null;
    sulphur_dioxide?: number | null;
    ozone?: number | null;
  };
  error?: boolean;
  reason?: string;
}

interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  admin2?: string;
  country_code?: string;
}

export async function fetchLiveAqi(location: {
  name: string;
  area: string;
  state: string;
  latitude: number;
  longitude: number;
}): Promise<LiveAqiData> {
  const url = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
  url.searchParams.set("latitude", String(location.latitude));
  url.searchParams.set("longitude", String(location.longitude));
  url.searchParams.set(
    "current",
    "us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"
  );
  url.searchParams.set("timezone", "Asia/Kolkata");

  const response = await fetch(url.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(
      `Live air quality service returned HTTP ${response.status}. Please retry.`
    );
  }

  const data = (await response.json()) as OpenMeteoAirQualityResponse;

  if (data.error || !data.current) {
    throw new Error(
      data.reason || "Live air quality reading is unavailable for this location."
    );
  }

  const pollutants: PollutantMetrics = {
    pm25: data.current.pm2_5 ?? null,
    pm10: data.current.pm10 ?? null,
    no2: data.current.nitrogen_dioxide ?? null,
    so2: data.current.sulphur_dioxide ?? null,
    co: data.current.carbon_monoxide ?? null,
    o3: data.current.ozone ?? null,
    usAqi: data.current.us_aqi ?? null,
  };

  if (pollutants.pm25 === null && pollutants.pm10 === null && pollutants.usAqi === null) {
    throw new Error("Upstream API returned empty pollutant readings.");
  }

  const { naqi, category, dominantPollutant } = calculateCpCbNaqi(pollutants);

  return {
    locationName: location.name,
    area: location.area,
    state: location.state,
    latitude: data.latitude,
    longitude: data.longitude,
    naqi,
    category,
    dominantPollutant,
    pollutants,
    source: "Open-Meteo Air Quality API (CAMS/ECMWF Live) · CPCB NAQI",
    lastUpdated: data.current.time,
    timezone: data.timezone_abbreviation || "IST",
  };
}

export async function searchIndianLocations(
  query: string
): Promise<IndianLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", trimmed);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  url.searchParams.set("countryCode", "IN");

  const response = await fetch(url.toString(), {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Location search failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    results?: OpenMeteoGeocodingResult[];
  };

  return (data.results ?? []).map((item) => ({
    id: `geo-${item.id}`,
    name: item.name,
    area: item.admin2 || item.name,
    state: item.admin1 || "India",
    latitude: item.latitude,
    longitude: item.longitude,
  }));
}
