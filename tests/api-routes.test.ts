import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as getAqi } from "@/app/api/aqi/route";
import { POST as postRecommendations } from "@/app/api/recommendations/route";

vi.mock("@google/genai", () => {
  class MockGoogleGenAI {
    models = {
      generateContent: async () => ({
        text: JSON.stringify({
          summary:
            "Live PM2.5 is elevated; shift outdoor errands to midday and use metro transit.",
          healthAlertLevel: "High",
          lowEmissionRoutine: [
            {
              title: "Metro Shift",
              action: "Use Metro instead of open-air auto.",
              timing: "4 PM - 8 PM",
              reason: "Reduces tailpipe PM2.5 inhalation.",
            },
          ],
          indoorAirHacks: [
            {
              title: "Seal Windows",
              action: "Close street-facing windows during rush hour.",
              whenToAct: "Evening peak",
              whyItWorks: "Limits outdoor particulate infiltration.",
            },
          ],
          sustainableAlternatives: [
            {
              choice: "Delhi Metro",
              insteadOf: "Single-occupancy car",
              whyAndImpact: "Cuts per-passenger NO2 and PM2.5 emissions.",
            },
          ],
        }),
      }),
    };
  }

  return {
    Type: {
      OBJECT: "OBJECT",
      ARRAY: "ARRAY",
      STRING: "STRING",
    },
    GoogleGenAI: MockGoogleGenAI,
  };
});

describe("API Route Handlers", () => {
  const originalApiKey = process.env.GEMINI_API_KEY;

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalApiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
  });

  it("GET /api/aqi validates query params and returns live AQI JSON", async () => {
    const badReq = new NextRequest(
      "http://localhost:3000/api/aqi?locationId=nonexistent"
    );
    const badRes = await getAqi(badReq);
    expect(badRes.status).toBe(400);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          latitude: 28.6,
          longitude: 77.3,
          timezone_abbreviation: "IST",
          current: {
            time: "2026-11-29T20:30",
            us_aqi: 120,
            pm2_5: 55,
            pm10: 85,
            nitrogen_dioxide: 30,
            sulphur_dioxide: 12,
            carbon_monoxide: 800,
            ozone: 40,
          },
        }),
      })
    );

    const okReq = new NextRequest(
      "http://localhost:3000/api/aqi?locationId=delhi-anand-vihar"
    );
    const okRes = await getAqi(okReq);
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.locationName).toBe("Delhi");
    expect(body.category).toBe("Satisfactory");
  });

  it("POST /api/recommendations handles missing key (503), bad input (400), and mocked Gemini success (200)", async () => {
    const badReq = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const badRes = await postRecommendations(badReq);
    expect(badRes.status).toBe(400);

    const sampleAqi = {
      locationName: "Delhi",
      area: "Anand Vihar",
      state: "Delhi NCR",
      latitude: 28.6,
      longitude: 77.3,
      naqi: 310,
      category: "Very Poor",
      dominantPollutant: "PM2.5",
      pollutants: {
        pm25: 135,
        pm10: 190,
        no2: 80,
        so2: 40,
        co: 1500,
        o3: 30,
        usAqi: 195,
      },
      source: "Open-Meteo Air Quality API",
      lastUpdated: "2026-11-29T20:30",
      timezone: "IST",
    };

    delete process.env.GEMINI_API_KEY;
    const noKeyReq = new NextRequest(
      "http://localhost:3000/api/recommendations",
      {
        method: "POST",
        body: JSON.stringify({
          aqi: sampleAqi,
          profileId: "commuter",
          routineWindowId: "evening",
        }),
      }
    );
    const noKeyRes = await postRecommendations(noKeyReq);
    expect(noKeyRes.status).toBe(503);

    process.env.GEMINI_API_KEY = "test-mock-key";
    const okReq = new NextRequest("http://localhost:3000/api/recommendations", {
      method: "POST",
      body: JSON.stringify({
        aqi: sampleAqi,
        profileId: "commuter",
        routineWindowId: "evening",
      }),
    });
    const okRes = await postRecommendations(okReq);
    expect(okRes.status).toBe(200);
    const payload = await okRes.json();
    expect(payload.healthAlertLevel).toBe("High");
    expect(payload.lowEmissionRoutine).toHaveLength(1);
    expect(payload.indoorAirHacks).toHaveLength(1);
    expect(payload.sustainableAlternatives).toHaveLength(1);
  });
});
