"use client";

import { Sparkles } from "lucide-react";
import { SAMPLE_SCENARIOS } from "@/lib/locations";
import { SampleScenario } from "@/lib/types";

interface SampleScenariosProps {
  activeScenarioId: string | null;
  onSelectScenario: (scenario: SampleScenario) => void;
  disabled?: boolean;
}

export function SampleScenarios({
  activeScenarioId,
  onSelectScenario,
  disabled = false,
}: SampleScenariosProps) {
  return (
    <section
      aria-label="1-Click Sample Scenarios"
      className="rounded-2xl border border-emerald-200/80 bg-white/90 p-4 shadow-sm backdrop-blur"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              1-Click Sample Scenarios
            </h2>
            <p className="text-xs text-slate-600">
              Instantly test different Indian cities, profiles, and routine windows with live AQI data
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {SAMPLE_SCENARIOS.map((scenario) => {
          const isActive = activeScenarioId === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectScenario(scenario)}
              className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 ${
                isActive
                  ? "border-emerald-600 bg-emerald-50/90 ring-1 ring-emerald-600"
                  : "border-slate-200 bg-slate-50/70 hover:border-emerald-300 hover:bg-emerald-50/40"
              }`}
            >
              <span className="mb-1.5 inline-flex items-center rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200">
                {scenario.badge}
              </span>
              <span className="text-sm font-semibold text-slate-900">
                {scenario.label}
              </span>
              <span className="mt-1 text-xs leading-relaxed text-slate-600">
                {scenario.description}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
