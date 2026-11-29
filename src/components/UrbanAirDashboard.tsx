"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Wind } from "lucide-react";
import { PRESET_LOCATIONS } from "@/lib/locations";
import {
  IndianLocation,
  LiveAqiData,
  RoutineWindowId,
  TailoredRecommendations,
  UserProfileId,
} from "@/lib/types";
import { LatestCityTrends } from "./LatestCityTrends";
import { LiveAqiPanel } from "./LiveAqiPanel";
import { LocationAndProfileControls } from "./LocationAndProfileControls";
import { RecommendationPillars } from "./RecommendationPillars";

export function UrbanAirDashboard() {
  const [selectedLocation, setSelectedLocation] = useState<IndianLocation>(
    PRESET_LOCATIONS[0]
  );
  const [selectedProfile, setSelectedProfile] =
    useState<UserProfileId>("commuter");
  const [selectedRoutine, setSelectedRoutine] =
    useState<RoutineWindowId>("evening");

  const [aqiData, setAqiData] = useState<LiveAqiData | null>(null);
  const [aqiLoading, setAqiLoading] = useState<boolean>(true);
  const [aqiError, setAqiError] = useState<string | null>(null);

  const [recommendations, setRecommendations] =
    useState<TailoredRecommendations | null>(null);
  const [recLoading, setRecLoading] = useState<boolean>(false);
  const [recError, setRecError] = useState<string | null>(null);

  const requestSeqRef = useRef(0);

  const fetchRecommendationsForAqi = useCallback(
    async (
      liveAqi: LiveAqiData,
      profileId: UserProfileId,
      routineWindowId: RoutineWindowId,
      seq: number
    ) => {
      setRecLoading(true);
      setRecError(null);
      try {
        const res = await fetch("/api/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            aqi: liveAqi,
            profileId,
            routineWindowId,
          }),
        });
        const data = (await res.json()) as TailoredRecommendations & {
          error?: string;
        };
        if (requestSeqRef.current !== seq) return;
        if (!res.ok) {
          throw new Error(data.error || "Failed to generate recommendations.");
        }
        setRecommendations(data);
      } catch (err) {
        if (requestSeqRef.current !== seq) return;
        setRecommendations(null);
        setRecError(
          err instanceof Error
            ? err.message
            : "Failed to generate recommendations."
        );
      } finally {
        if (requestSeqRef.current === seq) {
          setRecLoading(false);
        }
      }
    },
    []
  );

  const runFullAnalysis = useCallback(
    async (
      location: IndianLocation,
      profileId: UserProfileId,
      routineWindowId: RoutineWindowId
    ) => {
      const seq = ++requestSeqRef.current;
      setAqiLoading(true);
      setAqiError(null);
      setRecommendations(null);
      setRecError(null);

      try {
        const params = new URLSearchParams({
          lat: String(location.latitude),
          lon: String(location.longitude),
          name: location.name,
          area: location.area,
          state: location.state,
        });
        const res = await fetch(`/api/aqi?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as LiveAqiData & { error?: string };
        if (requestSeqRef.current !== seq) return;
        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch live AQI data.");
        }
        setAqiData(data);
        setAqiLoading(false);
        await fetchRecommendationsForAqi(
          data,
          profileId,
          routineWindowId,
          seq
        );
      } catch (err) {
        if (requestSeqRef.current !== seq) return;
        setAqiData(null);
        setAqiLoading(false);
        setRecLoading(false);
        setAqiError(
          err instanceof Error
            ? err.message
            : "Failed to fetch live AQI data."
        );
      }
    },
    [fetchRecommendationsForAqi]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void runFullAnalysis(PRESET_LOCATIONS[0], "commuter", "evening");
    }, 0);
    return () => clearTimeout(timer);
  }, [runFullAnalysis]);

  function handleLocationChange(loc: IndianLocation) {
    setSelectedLocation(loc);
    void runFullAnalysis(loc, selectedProfile, selectedRoutine);
  }

  function handleProfileChange(profile: UserProfileId) {
    setSelectedProfile(profile);
    if (aqiData) {
      const seq = ++requestSeqRef.current;
      void fetchRecommendationsForAqi(aqiData, profile, selectedRoutine, seq);
    } else {
      void runFullAnalysis(selectedLocation, profile, selectedRoutine);
    }
  }

  function handleRoutineChange(routine: RoutineWindowId) {
    setSelectedRoutine(routine);
    if (aqiData) {
      const seq = ++requestSeqRef.current;
      void fetchRecommendationsForAqi(aqiData, selectedProfile, routine, seq);
    } else {
      void runFullAnalysis(selectedLocation, selectedProfile, routine);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-slate-50 to-slate-100 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Wind className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
              Vayu-Green · Urban Air Quality Assistant
            </h1>
            <p className="text-xs text-slate-600 sm:text-sm">
              Live Indian air quality readings &amp; practical daily guidance for cleaner breathing
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <LatestCityTrends
          selectedLocationId={selectedLocation.id}
          onSelectLocation={handleLocationChange}
          disabled={aqiLoading}
        />

        <LocationAndProfileControls
          selectedLocation={selectedLocation}
          selectedProfile={selectedProfile}
          selectedRoutine={selectedRoutine}
          onLocationChange={handleLocationChange}
          onProfileChange={handleProfileChange}
          onRoutineChange={handleRoutineChange}
          onRefresh={() =>
            void runFullAnalysis(
              selectedLocation,
              selectedProfile,
              selectedRoutine
            )
          }
          isLoading={aqiLoading || recLoading}
        />

        <LiveAqiPanel
          aqi={aqiData}
          isLoading={aqiLoading}
          error={aqiError}
          onRetry={() =>
            void runFullAnalysis(
              selectedLocation,
              selectedProfile,
              selectedRoutine
            )
          }
        />

        <RecommendationPillars
          recommendations={recommendations}
          isLoading={recLoading}
          error={recError}
          onRetry={() => {
            if (aqiData) {
              const seq = ++requestSeqRef.current;
              void fetchRecommendationsForAqi(
                aqiData,
                selectedProfile,
                selectedRoutine,
                seq
              );
            }
          }}
        />
      </main>
    </div>
  );
}
