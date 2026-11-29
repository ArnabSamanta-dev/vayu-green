import { AqiCategory, PollutantMetrics } from "./types";

interface Breakpoint {
  cLow: number;
  cHigh: number;
  iLow: number;
  iHigh: number;
}

// Official Indian CPCB National Air Quality Index (NAQI) breakpoints
const PM25_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 },
  { cLow: 30, cHigh: 60, iLow: 51, iHigh: 100 },
  { cLow: 60, cHigh: 90, iLow: 101, iHigh: 200 },
  { cLow: 90, cHigh: 120, iLow: 201, iHigh: 300 },
  { cLow: 120, cHigh: 250, iLow: 301, iHigh: 400 },
  { cLow: 250, cHigh: 500, iLow: 401, iHigh: 500 },
];

const PM10_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
  { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
  { cLow: 100, cHigh: 250, iLow: 101, iHigh: 200 },
  { cLow: 250, cHigh: 350, iLow: 201, iHigh: 300 },
  { cLow: 350, cHigh: 430, iLow: 301, iHigh: 400 },
  { cLow: 430, cHigh: 600, iLow: 401, iHigh: 500 },
];

const NO2_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
  { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
  { cLow: 80, cHigh: 180, iLow: 101, iHigh: 200 },
  { cLow: 180, cHigh: 280, iLow: 201, iHigh: 300 },
  { cLow: 280, cHigh: 400, iLow: 301, iHigh: 400 },
  { cLow: 400, cHigh: 800, iLow: 401, iHigh: 500 },
];

const SO2_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 40, iLow: 0, iHigh: 50 },
  { cLow: 40, cHigh: 80, iLow: 51, iHigh: 100 },
  { cLow: 80, cHigh: 380, iLow: 101, iHigh: 200 },
  { cLow: 380, cHigh: 800, iLow: 201, iHigh: 300 },
  { cLow: 800, cHigh: 1600, iLow: 301, iHigh: 400 },
  { cLow: 1600, cHigh: 2500, iLow: 401, iHigh: 500 },
];

const O3_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 50, iLow: 0, iHigh: 50 },
  { cLow: 50, cHigh: 100, iLow: 51, iHigh: 100 },
  { cLow: 100, cHigh: 168, iLow: 101, iHigh: 200 },
  { cLow: 168, cHigh: 208, iLow: 201, iHigh: 300 },
  { cLow: 208, cHigh: 748, iLow: 301, iHigh: 400 },
  { cLow: 748, cHigh: 1000, iLow: 401, iHigh: 500 },
];

// CO in mg/m³
const CO_BREAKPOINTS: Breakpoint[] = [
  { cLow: 0, cHigh: 1.0, iLow: 0, iHigh: 50 },
  { cLow: 1.0, cHigh: 2.0, iLow: 51, iHigh: 100 },
  { cLow: 2.0, cHigh: 10.0, iLow: 101, iHigh: 200 },
  { cLow: 10.0, cHigh: 17.0, iLow: 201, iHigh: 300 },
  { cLow: 17.0, cHigh: 34.0, iLow: 301, iHigh: 400 },
  { cLow: 34.0, cHigh: 50.0, iLow: 401, iHigh: 500 },
];

function computeSubIndex(value: number | null, breakpoints: Breakpoint[]): number | null {
  if (value === null || Number.isNaN(value) || value < 0) return null;

  for (const bp of breakpoints) {
    if (value <= bp.cHigh) {
      return Math.round(
        ((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (value - bp.cLow) +
          bp.iLow
      );
    }
  }
  return 500;
}

export function getNaqiCategory(naqi: number): AqiCategory {
  if (naqi <= 50) return "Good";
  if (naqi <= 100) return "Satisfactory";
  if (naqi <= 200) return "Moderate";
  if (naqi <= 300) return "Poor";
  if (naqi <= 400) return "Very Poor";
  return "Severe";
}

export function calculateCpCbNaqi(pollutants: PollutantMetrics): {
  naqi: number;
  category: AqiCategory;
  dominantPollutant: string;
} {
  const candidates: Array<{ name: string; subIndex: number | null }> = [
    { name: "PM2.5", subIndex: computeSubIndex(pollutants.pm25, PM25_BREAKPOINTS) },
    { name: "PM10", subIndex: computeSubIndex(pollutants.pm10, PM10_BREAKPOINTS) },
    { name: "NO₂", subIndex: computeSubIndex(pollutants.no2, NO2_BREAKPOINTS) },
    { name: "SO₂", subIndex: computeSubIndex(pollutants.so2, SO2_BREAKPOINTS) },
    { name: "O₃", subIndex: computeSubIndex(pollutants.o3, O3_BREAKPOINTS) },
    {
      name: "CO",
      subIndex: computeSubIndex(
        pollutants.co !== null ? pollutants.co / 1000 : null,
        CO_BREAKPOINTS
      ),
    },
  ];

  let maxSubIndex = -1;
  let dominant = "PM2.5";

  for (const item of candidates) {
    if (item.subIndex !== null && item.subIndex > maxSubIndex) {
      maxSubIndex = item.subIndex;
      dominant = item.name;
    }
  }

  const finalNaqi =
    maxSubIndex >= 0 ? maxSubIndex : pollutants.usAqi ?? 0;

  return {
    naqi: finalNaqi,
    category: getNaqiCategory(finalNaqi),
    dominantPollutant: dominant,
  };
}

export function getCategoryStyles(category: AqiCategory): {
  bg: string;
  text: string;
  border: string;
  dot: string;
  summary: string;
} {
  switch (category) {
    case "Good":
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-800",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
        summary: "Minimal impact; ideal for outdoor routines.",
      };
    case "Satisfactory":
      return {
        bg: "bg-lime-50",
        text: "text-lime-800",
        border: "border-lime-200",
        dot: "bg-lime-500",
        summary: "Minor breathing discomfort to sensitive people.",
      };
    case "Moderate":
      return {
        bg: "bg-amber-50",
        text: "text-amber-900",
        border: "border-amber-200",
        dot: "bg-amber-500",
        summary: "Discomfort for asthma, children, and older adults.",
      };
    case "Poor":
      return {
        bg: "bg-orange-50",
        text: "text-orange-900",
        border: "border-orange-200",
        dot: "bg-orange-500",
        summary: "Breathing discomfort on prolonged outdoor exposure.",
      };
    case "Very Poor":
      return {
        bg: "bg-rose-50",
        text: "text-rose-900",
        border: "border-rose-200",
        dot: "bg-rose-600",
        summary: "Respiratory illness risk on prolonged exposure.",
      };
    case "Severe":
      return {
        bg: "bg-red-100",
        text: "text-red-950",
        border: "border-red-300",
        dot: "bg-red-700",
        summary: "Affects healthy people and seriously impacts sensitive groups.",
      };
  }
}
