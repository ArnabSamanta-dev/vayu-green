"use client";

import {
  AlertCircle,
  Check,
  Compass,
  Home,
  Leaf,
  Sparkles,
} from "lucide-react";
import { TailoredRecommendations } from "@/lib/types";

interface RecommendationPillarsProps {
  recommendations: TailoredRecommendations | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const ALERT_BADGE: Record<
  TailoredRecommendations["healthAlertLevel"],
  string
> = {
  Low: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Moderate: "bg-lime-50 text-lime-800 border-lime-200",
  Elevated: "bg-amber-50 text-amber-900 border-amber-200",
  High: "bg-orange-50 text-orange-900 border-orange-200",
  Critical: "bg-rose-50 text-rose-900 border-rose-200",
};

export function RecommendationPillars({
  recommendations,
  isLoading,
  error,
  onRetry,
}: RecommendationPillarsProps) {
  if (error) {
    const isMissingKey = error.includes("GEMINI_API_KEY");
    return (
      <section
        aria-label="Guidance Status"
        className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-amber-950 shadow-xs"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h2 className="text-sm font-semibold">
                {isMissingKey
                  ? "Gemini API Key Required"
                  : "Unable to Load Personalized Guidance"}
              </h2>
              <p className="text-sm font-normal text-amber-900">{error}</p>
            </div>
          </div>
          {!isMissingKey && (
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 rounded-xl bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900"
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section
        aria-label="Loading Tailored Guidance"
        className="space-y-5"
      >
        <div className="animate-pulse rounded-2xl border border-amber-200/60 bg-amber-50/40 p-5 shadow-xs">
          <div className="h-4 w-44 rounded bg-amber-200/70" />
          <div className="mt-3 h-4 w-full rounded bg-amber-100/70" />
          <div className="mt-2 h-4 w-3/4 rounded bg-amber-100/70" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="h-5 w-44 rounded bg-slate-200" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!recommendations) return null;

  return (
    <section aria-label="Personalized Air Quality Guidance" className="space-y-5">
      {/* Eye-Friendly Warm Summary Card */}
      <div className="rounded-2xl border border-amber-200/75 border-l-4 border-l-amber-400 bg-amber-50/55 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">
              Today&apos;s Air Quality Summary
            </h2>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              ALERT_BADGE[recommendations.healthAlertLevel]
            }`}
          >
            Exposure Level: {recommendations.healthAlertLevel}
          </span>
        </div>
        <p className="mt-2.5 text-sm font-normal leading-relaxed text-slate-800">
          {recommendations.summary}
        </p>
      </div>

      {/* Routine & Indoor Hacks: Unified Responsive 2-Column Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Pillar 1: Low-Emission Daily Routine */}
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <header className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-200/70">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Low-Emission Daily Routine
              </h3>
              <p className="text-xs text-slate-500">
                Practical timing and travel adjustments for your day
              </p>
            </div>
          </header>

          <div className="divide-y divide-slate-100">
            {recommendations.lowEmissionRoutine.map((item, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h4>
                  <span className="rounded-md border border-sky-200/70 bg-sky-50/80 px-2.5 py-0.5 text-xs font-medium text-sky-900">
                    {item.timing}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-normal leading-relaxed text-slate-700">
                  {item.action}
                </p>
                <p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">
                  Why: {item.reason}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Pillar 2: Indoor Air Quality Hacks (Note-Style Checklist) */}
        <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <header className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-200/70">
              <Home className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Indoor Air Quality Hacks
              </h3>
              <p className="text-xs text-slate-500">
                Simple checklist to keep indoor air cleaner
              </p>
            </div>
          </header>

          <ul className="divide-y divide-slate-100">
            {recommendations.indoorAirHacks.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-teal-300/80 bg-teal-50 text-teal-700"
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.25]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <span className="rounded-md border border-teal-200/70 bg-teal-50/70 px-2.5 py-0.5 text-xs font-medium text-teal-900">
                      {item.whenToAct}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-normal leading-relaxed text-slate-700">
                    {item.action}
                  </p>
                  <p className="mt-1 text-xs font-normal leading-relaxed text-slate-500">
                    Impact: {item.whyItWorks}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {/* Pillar 3: Sustainable Alternatives (Clean Semi-Table Layout) */}
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <header className="mb-4 flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Sustainable Alternatives &amp; Direct Impact
            </h3>
            <p className="text-xs text-slate-500">
              Everyday swaps that lower personal exposure and urban emissions
            </p>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Recommended Option</th>
                <th className="px-4 py-2.5">Instead Of</th>
                <th className="py-2.5 pl-4">Why &amp; Direct Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-normal text-slate-700">
              {recommendations.sustainableAlternatives.map((item, idx) => (
                <tr key={idx} className="align-top">
                  <td className="py-3.5 pr-4 font-medium text-slate-900">
                    {item.choice}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {item.insteadOf}
                  </td>
                  <td className="py-3.5 pl-4 leading-relaxed text-slate-700">
                    {item.whyAndImpact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
