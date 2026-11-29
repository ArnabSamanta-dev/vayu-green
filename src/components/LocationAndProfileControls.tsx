"use client";

import { useState } from "react";
import { Clock, MapPin, RefreshCw, Search, User } from "lucide-react";
import {
  PRESET_LOCATIONS,
  ROUTINE_WINDOWS,
  USER_PROFILES,
} from "@/lib/locations";
import {
  IndianLocation,
  RoutineWindowId,
  UserProfileId,
} from "@/lib/types";

interface LocationAndProfileControlsProps {
  selectedLocation: IndianLocation;
  selectedProfile: UserProfileId;
  selectedRoutine: RoutineWindowId;
  onLocationChange: (location: IndianLocation) => void;
  onProfileChange: (profile: UserProfileId) => void;
  onRoutineChange: (routine: RoutineWindowId) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export function LocationAndProfileControls({
  selectedLocation,
  selectedProfile,
  selectedRoutine,
  onLocationChange,
  onProfileChange,
  onRoutineChange,
  onRefresh,
  isLoading,
}: LocationAndProfileControlsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<IndianLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) return;

    setIsSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `/api/locations?q=${encodeURIComponent(trimmed)}`
      );
      const data = (await res.json()) as {
        results?: IndianLocation[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to search locations.");
      }
      setSearchResults(data.results ?? []);
      if ((data.results ?? []).length === 0) {
        setSearchError(`No Indian locations found for "${trimmed}".`);
      }
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : "Location search failed."
      );
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <section
      aria-label="Location, Profile, and Routine Controls"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Location Selector + Custom Search */}
        <div className="space-y-3 lg:col-span-5">
          <label
            htmlFor="city-preset-select"
            className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase"
          >
            <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Indian City / Area
          </label>
          <select
            id="city-preset-select"
            value={
              PRESET_LOCATIONS.some((l) => l.id === selectedLocation.id)
                ? selectedLocation.id
                : "custom"
            }
            onChange={(e) => {
              const found = PRESET_LOCATIONS.find(
                (loc) => loc.id === e.target.value
              );
              if (found) {
                setSearchResults([]);
                onLocationChange(found);
              }
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
          >
            {!PRESET_LOCATIONS.some((l) => l.id === selectedLocation.id) && (
              <option value="custom">
                {selectedLocation.name} — {selectedLocation.area} (
                {selectedLocation.state})
              </option>
            )}
            {PRESET_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.name} — {loc.area} ({loc.state})
              </option>
            ))}
          </select>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any Indian city (e.g. Jaipur, Lucknow)"
                aria-label="Search any Indian city"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || searchQuery.trim().length < 2}
              className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSearching ? "Finding…" : "Find"}
            </button>
          </form>

          {searchError && (
            <p className="text-xs text-amber-700" role="status">
              {searchError}
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onLocationChange(item);
                    setSearchResults([]);
                  }}
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                >
                  {item.name}, {item.state}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Profile Selector */}
        <div className="space-y-3 lg:col-span-4">
          <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase">
            <User className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            User Profile
          </span>
          <div className="grid grid-cols-2 gap-2">
            {USER_PROFILES.map((profile) => {
              const active = selectedProfile === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => onProfileChange(profile.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                    active
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/60"
                  }`}
                >
                  {profile.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-600">
            {USER_PROFILES.find((p) => p.id === selectedProfile)?.description}
          </p>
        </div>

        {/* Routine Window + Refresh */}
        <div className="flex flex-col justify-between space-y-3 lg:col-span-3">
          <div className="space-y-2.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase">
              <Clock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Routine Window
            </span>
            <div className="space-y-1.5">
              {ROUTINE_WINDOWS.map((win) => {
                const active = selectedRoutine === win.id;
                return (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => onRoutineChange(win.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                      active
                        ? "border-slate-900 bg-slate-900 font-semibold text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    <span>{win.label}</span>
                    <span
                      className={`text-[11px] ${
                        active ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      {win.timeRange}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {isLoading ? "Refreshing Live Data…" : "Refresh Live Analysis"}
          </button>
        </div>
      </div>
    </section>
  );
}
