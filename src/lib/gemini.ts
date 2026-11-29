import { GoogleGenAI, Type } from "@google/genai";
import { ROUTINE_WINDOWS, USER_PROFILES } from "./locations";
import {
  LiveAqiData,
  RoutineWindowId,
  TailoredRecommendations,
  UserProfileId,
} from "./types";

const recommendationSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description:
        "A 2-sentence executive summary interpreting the exact live AQI and dominant pollutant for this user profile and routine window.",
    },
    healthAlertLevel: {
      type: Type.STRING,
      enum: ["Low", "Moderate", "Elevated", "High", "Critical"],
    },
    lowEmissionRoutine: {
      type: Type.ARRAY,
      description:
        "3 concise, practical recommendations for commute timing, trip combining, and outdoor vs indoor adjustments.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          timing: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ["title", "action", "timing", "reason"],
      },
    },
    indoorAirHacks: {
      type: Type.ARRAY,
      description:
        "3 actionable indoor air quality steps explaining when and how to act based on outdoor vs indoor pollutant levels.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          action: { type: Type.STRING },
          whenToAct: { type: Type.STRING },
          whyItWorks: { type: Type.STRING },
        },
        required: ["title", "action", "whenToAct", "whyItWorks"],
      },
    },
    sustainableAlternatives: {
      type: Type.ARRAY,
      description:
        "3 realistic eco-friendly choices for Indian cities with clear Why & Impact explanations.",
      items: {
        type: Type.OBJECT,
        properties: {
          choice: { type: Type.STRING },
          insteadOf: { type: Type.STRING },
          whyAndImpact: { type: Type.STRING },
        },
        required: ["choice", "insteadOf", "whyAndImpact"],
      },
    },
  },
  required: [
    "summary",
    "healthAlertLevel",
    "lowEmissionRoutine",
    "indoorAirHacks",
    "sustainableAlternatives",
  ],
};

function formatMetric(value: number | null, unit: string): string {
  return value === null ? "N/A" : `${value} ${unit}`;
}

export async function generateTailoredRecommendations(params: {
  aqi: LiveAqiData;
  profileId: UserProfileId;
  routineWindowId: RoutineWindowId;
}): Promise<TailoredRecommendations> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local to generate AI recommendations."
    );
  }

  const profile = USER_PROFILES.find((p) => p.id === params.profileId);
  const routine = ROUTINE_WINDOWS.find((r) => r.id === params.routineWindowId);
  if (!profile || !routine) {
    throw new Error("Invalid user profile or routine window.");
  }

  const primaryModel = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
  const candidateModels = Array.from(
    new Set([
      primaryModel,
      "gemini-flash-lite-latest",
      "gemini-3.5-flash",
      "gemini-3.8-flash",
    ])
  );
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: 20000 },
  });

  const { aqi } = params;
  const prompt = `You are "Urban Air Quality Assistant", an environmental health and low-emission urban mobility advisor for Indian cities.

STRICT GROUNDING RULES:
1. Base all advice strictly on the VERIFIED LIVE AIR QUALITY DATA below.
2. NEVER invent, modify, or guess AQI or pollutant numbers. If citing a number, cite only the exact values provided below.
3. Keep every recommendation concise, practical, non-generic, and tailored to Indian urban conditions (metro/bus/auto/e-rickshaw, wet mopping, kitchen exhaust, thermal inversion timings, N95/KN95 masks when needed).

VERIFIED LIVE AIR QUALITY DATA:
- City / Area: ${aqi.locationName} (${aqi.area}, ${aqi.state})
- CPCB NAQI: ${aqi.naqi} (${aqi.category})
- Dominant Pollutant: ${aqi.dominantPollutant}
- PM2.5: ${formatMetric(aqi.pollutants.pm25, "µg/m³")}
- PM10: ${formatMetric(aqi.pollutants.pm10, "µg/m³")}
- NO₂: ${formatMetric(aqi.pollutants.no2, "µg/m³")}
- SO₂: ${formatMetric(aqi.pollutants.so2, "µg/m³")}
- O₃: ${formatMetric(aqi.pollutants.o3, "µg/m³")}
- CO: ${formatMetric(aqi.pollutants.co, "µg/m³")}
- US AQI: ${aqi.pollutants.usAqi ?? "N/A"}
- Data Source: ${aqi.source}
- Last Updated: ${aqi.lastUpdated} (${aqi.timezone})

USER CONTEXT:
- Profile: ${profile.label} (${profile.description})
- Selected Routine Window: ${routine.label} (${routine.timeRange} — ${routine.description})

Generate exactly 3 items for each of the 3 pillars:
1. lowEmissionRoutine: Specific commute timing, trip combining, and outdoor vs indoor adjustments for this profile and window.
2. indoorAirHacks: Actionable indoor air steps explaining when and how to act (e.g., ventilation vs sealing windows, wet dusting, cooking exhaust, air purifier/DIY filtration).
3. sustainableAlternatives: Practical eco-friendly swaps with a clear "whyAndImpact" explaining how they cut personal exposure or urban emissions.`;

  let responseText: string | undefined;
  let usedModel = primaryModel;
  let lastError: unknown;

  for (const candidate of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model: candidate,
        contents: prompt,
        config: {
          temperature: 0.35,
          responseMimeType: "application/json",
          responseSchema: recommendationSchema,
          abortSignal: AbortSignal.timeout(20000),
        },
      });
      if (response.text) {
        responseText = response.text;
        usedModel = candidate;
        break;
      }
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransientOrUnavailable =
        msg.includes("503") ||
        msg.includes("504") ||
        msg.includes("429") ||
        msg.includes("404") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("DEADLINE_EXCEEDED") ||
        msg.includes("NOT_FOUND") ||
        msg.includes("Timeout") ||
        msg.includes("aborted");
      if (!isTransientOrUnavailable) {
        throw err;
      }
    }
  }

  if (!responseText) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Gemini returned an empty response.");
  }

  const parsed = JSON.parse(responseText) as Omit<
    TailoredRecommendations,
    "groundedIn" | "model" | "generatedAt"
  >;

  return {
    ...parsed,
    groundedIn: {
      location: `${aqi.locationName} (${aqi.area})`,
      naqi: aqi.naqi,
      category: aqi.category,
      pm25: aqi.pollutants.pm25,
      pm10: aqi.pollutants.pm10,
      lastUpdated: aqi.lastUpdated,
      source: aqi.source,
    },
    model: usedModel,
    generatedAt: new Date().toISOString(),
  };
}
