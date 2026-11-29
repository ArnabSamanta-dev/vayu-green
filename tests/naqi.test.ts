import { describe, expect, it } from "vitest";
import {
  calculateCpCbNaqi,
  getCategoryStyles,
  getNaqiCategory,
} from "@/lib/naqi";

describe("CPCB NAQI calculator", () => {
  it("computes Good category for low pollutant concentrations", () => {
    const result = calculateCpCbNaqi({
      pm25: 15,
      pm10: 30,
      no2: 20,
      so2: 10,
      co: 500,
      o3: 25,
      usAqi: 42,
    });

    expect(result.naqi).toBe(30);
    expect(result.category).toBe("Good");
    expect(result.dominantPollutant).toBe("PM10");
  });

  it("identifies Very Poor PM2.5 as dominant pollutant during high smog", () => {
    const result = calculateCpCbNaqi({
      pm25: 216.1,
      pm10: 218.4,
      no2: 127,
      so2: 129.1,
      co: 2533,
      o3: 35,
      usAqi: 225,
    });

    expect(result.naqi).toBeGreaterThanOrEqual(301);
    expect(result.category).toBe("Very Poor");
    expect(result.dominantPollutant).toBe("PM2.5");
  });

  it("handles null and negative pollutant readings safely", () => {
    const fallbackToUsAqi = calculateCpCbNaqi({
      pm25: null,
      pm10: -5,
      no2: null,
      so2: null,
      co: null,
      o3: null,
      usAqi: 88,
    });
    expect(fallbackToUsAqi.naqi).toBe(88);
    expect(fallbackToUsAqi.category).toBe("Satisfactory");

    expect(getNaqiCategory(450)).toBe("Severe");
    expect(getCategoryStyles("Severe").dot).toContain("bg-");
  });
});
