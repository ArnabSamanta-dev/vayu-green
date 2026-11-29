import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLiveAqi, searchIndianLocations } from "@/lib/aqi";

describe("AQI service (offline mocked fetch)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("normalizes live Open-Meteo response into CPCB NAQI data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          latitude: 28.6,
          longitude: 77.3,
          timezone_abbreviation: "GMT+5:30",
          current: {
            time: "2026-11-29T22:30",
            us_aqi: 155,
            pm2_5: 75,
            pm10: 110,
            nitrogen_dioxide: 45,
            sulphur_dioxide: 18,
            carbon_monoxide: 1100,
            ozone: 32,
          },
        }),
      })
    );

    const data = await fetchLiveAqi({
      name: "Delhi",
      area: "Anand Vihar",
      state: "Delhi NCR",
      latitude: 28.6469,
      longitude: 77.3164,
    });

    expect(data.locationName).toBe("Delhi");
    expect(data.category).toBe("Moderate");
    expect(data.dominantPollutant).toBe("PM2.5");
    expect(data.lastUpdated).toBe("2026-11-29T22:30");
    expect(data.source).toContain("Open-Meteo");
  });

  it("throws when upstream returns non-OK HTTP status or empty readings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
      })
    );

    await expect(
      fetchLiveAqi({
        name: "Mumbai",
        area: "BKC",
        state: "Maharashtra",
        latitude: 19.0653,
        longitude: 72.8682,
      })
    ).rejects.toThrow(/HTTP 503/);
  });

  it("skips geocoding for short queries and maps valid Indian search results", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        results: [
          {
            id: 1269515,
            name: "Jaipur",
            latitude: 26.9196,
            longitude: 75.7878,
            admin1: "Rajasthan",
            admin2: "Jaipur",
          },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const empty = await searchIndianLocations("J");
    expect(empty).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();

    const results = await searchIndianLocations("Jaipur");
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      id: "geo-1269515",
      name: "Jaipur",
      state: "Rajasthan",
    });
  });
});
