"use client";

import { Activity, AlertTriangle, Clock, Database, Radio } from "lucide-react";
import { getCategoryStyles } from "@/lib/naqi";
import { LiveAqiData } from "@/lib/types";

interface LiveAqiPanelProps {
  aqi: LiveAqiData | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

function formatPollutant(value: number | null, unit = "µg/m³"): string {
  if (value === null || Number.isNaN(value)) return "—";
  return `${Math.round(value * 10) / 10} ${unit}`;
}

export function LiveAqiPanel({
  aqi,
  isLoading,
  error,
  onRetry,
}: LiveAqiPanelProps) {
  if (error) {
    return (
      <section
        aria-label="Live Air Quality Status"
        className="rounded-2xl border border-rose-200 bg-rose-50/80 p-5 text-rose-950 shadow-sm"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold">
                Live AQI Data Unavailable
              </h2>
              <p className="mt-1 text-xs text-rose-800">{error}</p>
              <p className="mt-1 text-xs text-rose-700">
                Guardrail active: No simulated or cached AQI numbers are shown.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-xl bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            Retry Live Fetch
          </button>
        </div>
      </section>
    );
  }

  if (isLoading && !aqi) {
    return (
      <section
        aria-label="Loading Live Air Quality"
        className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="h-8 w-56 rounded bg-slate-200" />
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-14 w-20 rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!aqi) return null;

  const styles = getCategoryStyles(aqi.category);
  const pollutantCards = [
    { label: "PM2.5", value: formatPollutant(aqi.pollutants.pm25) },
    { label: "PM10", value: formatPollutant(aqi.pollutants.pm10) },
    { label: "NO₂", value: formatPollutant(aqi.pollutants.no2) },
    { label: "SO₂", value: formatPollutant(aqi.pollutants.so2) },
    { label: "O₃", value: formatPollutant(aqi.pollutants.o3) },
    {
      label: "CO",
      value:
        aqi.pollutants.co !== null
          ? `${(aqi.pollutants.co / 1000).toFixed(2)} mg/m³`
          : "—",
    },
  ];

  return (
    <section
      aria-label="Verified Live Air Quality Readings"
      className={`rounded-2xl border p-5 shadow-sm transition-colors ${styles.bg} ${styles.border}`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Primary NAQI Score */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-slate-200/80">
              <Radio
                className="h-3.5 w-3.5 text-emerald-600"
                aria-hidden="true"
              />
              LIVE VERIFIED
            </span>
            <span className="text-xs font-medium text-slate-700">
              {aqi.locationName} · {aqi.area}, {aqi.state}
            </span>
          </div>

          <div className="flex items-baseline gap-4">
            <div>
              <span className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                {aqi.naqi}
              </span>
              <span className="ml-1.5 text-xs font-semibold text-slate-600">
                CPCB NAQI
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className={`inline-flex items-center gap-1.5 text-base font-bold ${styles.text}`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${styles.dot}`}
                  aria-hidden="true"
                />
                {aqi.category}
              </span>
              <span className="text-xs text-slate-700">
                Dominant: <strong>{aqi.dominantPollutant}</strong>
                {aqi.pollutants.usAqi !== null &&
                  ` · US AQI: ${aqi.pollutants.usAqi}`}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-700">{styles.summary}</p>
        </div>

        {/* Right: Pollutant Breakdown */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {pollutantCards.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-2xs"
            >
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Activity className="h-3 w-3 text-slate-400" aria-hidden="true" />
                {item.label}
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grounding Metadata Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-3 text-xs text-slate-700">
        <div className="flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Source:</strong> {aqi.source}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Last Updated:</strong> {aqi.lastUpdated} ({aqi.timezone})
          </span>
        </div>
      </div>
    </section>
  );
}
