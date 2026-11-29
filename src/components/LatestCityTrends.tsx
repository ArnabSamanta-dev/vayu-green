"use client";

import { useCallback, useEffect, useState } from "react";
import { Pause, Play, RefreshCw, TrendingUp } from "lucide-react";
import { PRESET_LOCATIONS } from "@/lib/locations";
import { getCategoryStyles } from "@/lib/naqi";
import { IndianLocation, LiveAqiData } from "@/lib/types";

interface TrendItem {
  locationId: string;
  data: LiveAqiData;
}

interface LatestCityTrendsProps {
  selectedLocationId: string;
  onSelectLocation: (location: IndianLocation) => void;
  disabled?: boolean;
}

export function LatestCityTrends({
  selectedLocationId,
  onSelectLocation,
  disabled = false,
}: LatestCityTrendsProps) {
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const loadTrends = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/trends", { cache: "no-store" });
      const payload = (await res.json()) as {
        trends?: TrendItem[];
        error?: string;
      };
      if (!res.ok || !payload.trends) {
        throw new Error(payload.error || "Unable to load city trends.");
      }
      setTrends(payload.trends);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load city trends."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTrends();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadTrends]);

  function handleCardClick(locationId: string) {
    const found = PRESET_LOCATIONS.find((loc) => loc.id === locationId);
    if (found) {
      onSelectLocation(found);
    }
  }

  return (
    <section
      aria-label="Latest City Air Trends"
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-xs backdrop-blur"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Latest City Air Trends
            </h2>
            <p className="text-xs text-slate-600">
              Live air quality pulses across Indian cities — tap any card to view full guidance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Resume city strip" : "Pause city strip"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            {isPaused ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void loadTrends()}
            disabled={isLoading}
            aria-label="Refresh city air trends"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {error}
        </p>
      )}

      {isLoading && trends.length === 0 ? (
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-20 w-52 shrink-0 animate-pulse rounded-xl border border-slate-100 bg-slate-100/80"
            />
          ))}
        </div>
      ) : trends.length > 0 ? (
        <div
          className="relative overflow-hidden py-1"
          onTouchStart={() => setIsPaused(true)}
        >
          <div
            className="animate-marquee-ltr flex w-max gap-3 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
            style={{
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {[...trends, ...trends].map((item, idx) => {
              const styles = getCategoryStyles(item.data.category);
              const isSelected = selectedLocationId === item.locationId;
              const pm25 =
                item.data.pollutants.pm25 !== null
                  ? `${Math.round(item.data.pollutants.pm25 * 10) / 10} µg/m³`
                  : "—";

              return (
                <button
                  key={`${item.locationId}-${idx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleCardClick(item.locationId)}
                  className={`flex w-56 shrink-0 flex-col justify-between rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-60 ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {item.data.locationName}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {item.data.area}
                      </div>
                    </div>
                    <span className="shrink-0 text-base font-bold text-slate-900">
                      {item.data.naqi}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium ${styles.bg} ${styles.text}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
                        aria-hidden="true"
                      />
                      {item.data.category}
                    </span>
                    <span className="text-slate-600">PM2.5: {pm25}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
