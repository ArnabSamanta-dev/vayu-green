import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LiveAqiPanel } from "@/components/LiveAqiPanel";
import { RecommendationPillars } from "@/components/RecommendationPillars";
import { LiveAqiData, TailoredRecommendations } from "@/lib/types";

describe("Core UI components", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders LiveAqiPanel with live metrics and error guardrail state", () => {
    const sampleAqi: LiveAqiData = {
      locationName: "Kolkata",
      area: "Ballygunge",
      state: "West Bengal",
      latitude: 22.53,
      longitude: 88.36,
      naqi: 116,
      category: "Moderate",
      dominantPollutant: "PM2.5",
      pollutants: {
        pm25: 64.5,
        pm10: 67.1,
        no2: 31.6,
        so2: 24.6,
        co: 786,
        o3: 56,
        usAqi: 119,
      },
      source: "Open-Meteo Air Quality API (CAMS/ECMWF Live) · CPCB NAQI",
      lastUpdated: "2026-11-29T22:30",
      timezone: "GMT+5:30",
    };

    render(
      <LiveAqiPanel
        aqi={sampleAqi}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText("116")).toBeTruthy();
    expect(screen.getByText("Moderate")).toBeTruthy();
    expect(screen.getByText("64.5 µg/m³")).toBeTruthy();
    expect(screen.getByText(/2026-11-29T22:30/)).toBeTruthy();

    cleanup();

    render(
      <LiveAqiPanel
        aqi={null}
        isLoading={false}
        error="Upstream API timeout"
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText("Live AQI Data Unavailable")).toBeTruthy();
    expect(
      screen.getByText(/No simulated or cached AQI numbers are shown/i)
    ).toBeTruthy();
  });

  it("renders RecommendationPillars with summary, checklist, and semi-table", () => {
    const rec: TailoredRecommendations = {
      summary: "Moderate PM2.5 in Ballygunge; plan outdoor walks before 4 PM.",
      healthAlertLevel: "Moderate",
      lowEmissionRoutine: [
        {
          title: "Midday Errands",
          action: "Complete grocery trips between 12 PM and 3 PM.",
          timing: "12:00 PM – 3:00 PM",
          reason: "Better atmospheric dispersion lowers ground-level smoke.",
        },
      ],
      indoorAirHacks: [
        {
          title: "Wet Mopping",
          action: "Mop floors with a damp cloth instead of dry sweeping.",
          whenToAct: "Morning",
          whyItWorks: "Prevents settled dust from resuspending indoors.",
        },
      ],
      sustainableAlternatives: [
        {
          choice: "Kolkata Metro",
          insteadOf: "Petrol cab",
          whyAndImpact: "Reduces urban tailpipe NO2 and CO emissions.",
        },
      ],
      groundedIn: {
        location: "Kolkata (Ballygunge)",
        naqi: 116,
        category: "Moderate",
        pm25: 64.5,
        pm10: 67.1,
        lastUpdated: "2026-11-29T22:30",
        source: "Open-Meteo Air Quality API",
      },
      model: "gemini-3.5-flash",
      generatedAt: "2026-11-29T17:00:00Z",
    };

    render(
      <RecommendationPillars
        recommendations={rec}
        isLoading={false}
        error={null}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText("Today's Air Quality Summary")).toBeTruthy();
    expect(screen.getByText("Midday Errands")).toBeTruthy();
    expect(screen.getByText("Wet Mopping")).toBeTruthy();
    expect(screen.getByText("Kolkata Metro")).toBeTruthy();
    expect(screen.getByText("Petrol cab")).toBeTruthy();
  });
});
