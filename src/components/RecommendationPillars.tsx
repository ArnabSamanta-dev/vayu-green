"use client";

import {
  AlertCircle,
  Compass,
  Home,
  Leaf,
  ShieldCheck,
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
  Low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Moderate: "bg-lime-100 text-lime-800 border-lime-200",
  Elevated: "bg-amber-100 text-amber-900 border-amber-200",
  High: "bg-orange-100 text-orange-900 border-orange-200",
  Critical: "bg-rose-100 text-rose-900 border-rose-200",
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
        aria-label="AI Recommendations Status"
        className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950 shadow-sm"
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
                  ? "Gemini API Key Required for AI Recommendations"
                  : "Unable to Generate Recommendations"}
              </h2>
              <p className="text-xs text-amber-900">{error}</p>
              {isMissingKey && (
                <p className="text-xs text-amber-800">
                  Add <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">GEMINI_API_KEY=your_key</code> to{" "}
                  <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">.env.local</code> and restart the dev server.
                </p>
              )}
            </div>
          </div>
          {!isMissingKey && (
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 rounded-xl bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900"
            >
              Retry Gemini
            </button>
          )}
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section
        aria-label="Generating Tailored Recommendations"
        className="space-y-4"
      >
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="h-4 w-48 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-full rounded bg-slate-100" />
          <div className="mt-1.5 h-4 w-3/4 rounded bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-24 rounded-xl bg-slate-100" />
              <div className="h-24 rounded-xl bg-slate-100" />
              <div className="h-24 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!recommendations) return null;

  return (
    <section aria-label="Tailored AI Recommendations" className="space-y-5">
      {/* Executive Summary Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">
              Gemini Air Quality Brief
            </h2>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              ALERT_BADGE[recommendations.healthAlertLevel]
            }`}
          >
            Exposure Risk: {recommendations.healthAlertLevel}
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
          {recommendations.summary}
        </p>
      </div>

      {/* 3 Core Pillars */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Pillar 1: Low-Emission Daily Routine */}
        <article className="flex flex-col rounded-2xl border border-sky-200/80 bg-white p-5 shadow-sm">
          <header className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Low-Emission Daily Routine
              </h3>
              <p className="text-xs text-slate-500">
                Commute timing, trip chaining & outdoor shifts
              </p>
            </div>
          </header>
          <div className="space-y-3">
            {recommendations.lowEmissionRoutine.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h4>
                  <span className="shrink-0 rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-800">
                    {item.timing}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {item.action}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  <strong>Why:</strong> {item.reason}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Pillar 2: Indoor Air Quality Hacks */}
        <article className="flex flex-col rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm">
          <header className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Home className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Indoor Air Quality Hacks
              </h3>
              <p className="text-xs text-slate-500">
                When & how to ventilate, seal, or filter
              </p>
            </div>
          </header>
          <div className="space-y-3">
            {recommendations.indoorAirHacks.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h4>
                  <span className="shrink-0 rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-800">
                    {item.whenToAct}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {item.action}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  <strong>How it helps:</strong> {item.whyItWorks}
                </p>
              </div>
            ))}
          </div>
        </article>

        {/* Pillar 3: Sustainable Alternatives & Direct Impact */}
        <article className="flex flex-col rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm">
          <header className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Sustainable Alternatives
              </h3>
              <p className="text-xs text-slate-500">
                Lower-emission choices & direct impact
              </p>
            </div>
          </header>
          <div className="space-y-3">
            {recommendations.sustainableAlternatives.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5"
              >
                <h4 className="text-sm font-semibold text-slate-900">
                  {item.choice}
                </h4>
                <p className="mt-1 text-[11px] font-medium text-slate-500">
                  Instead of: {item.insteadOf}
                </p>
                <p className="mt-2 rounded-lg bg-white/90 p-2 text-xs leading-relaxed text-emerald-950 ring-1 ring-emerald-200/60">
                  <strong className="text-emerald-700">Why & Impact: </strong>
                  {item.whyAndImpact}
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* Grounding Verification Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <ShieldCheck
            className="h-4 w-4 text-emerald-600"
            aria-hidden="true"
          />
          Grounded in verified live reading: {recommendations.groundedIn.location}{" "}
          · NAQI {recommendations.groundedIn.naqi} (
          {recommendations.groundedIn.category}) · Updated{" "}
          {recommendations.groundedIn.lastUpdated}
        </span>
        <span className="font-mono text-[11px] text-slate-500">
          Model: {recommendations.model}
        </span>
      </div>
    </section>
  );
}
