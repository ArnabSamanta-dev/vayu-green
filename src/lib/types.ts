export type UserProfileId =
  | "family"
  | "senior"
  | "commuter"
  | "student_fitness";

export type RoutineWindowId = "morning" | "afternoon" | "evening";

export type AqiCategory =
  | "Good"
  | "Satisfactory"
  | "Moderate"
  | "Poor"
  | "Very Poor"
  | "Severe";

export interface IndianLocation {
  id: string;
  name: string;
  area: string;
  state: string;
  latitude: number;
  longitude: number;
}

export interface UserProfileOption {
  id: UserProfileId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface RoutineWindowOption {
  id: RoutineWindowId;
  label: string;
  timeRange: string;
  description: string;
}

export interface PollutantMetrics {
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  usAqi: number | null;
}

export interface LiveAqiData {
  locationName: string;
  area: string;
  state: string;
  latitude: number;
  longitude: number;
  naqi: number;
  category: AqiCategory;
  dominantPollutant: string;
  pollutants: PollutantMetrics;
  source: string;
  lastUpdated: string;
  timezone: string;
}

export interface RoutineRecommendationItem {
  title: string;
  action: string;
  timing: string;
  reason: string;
}

export interface IndoorHackItem {
  title: string;
  action: string;
  whenToAct: string;
  whyItWorks: string;
}

export interface SustainableAlternativeItem {
  choice: string;
  insteadOf: string;
  whyAndImpact: string;
}

export interface TailoredRecommendations {
  summary: string;
  healthAlertLevel: "Low" | "Moderate" | "Elevated" | "High" | "Critical";
  lowEmissionRoutine: RoutineRecommendationItem[];
  indoorAirHacks: IndoorHackItem[];
  sustainableAlternatives: SustainableAlternativeItem[];
  groundedIn: {
    location: string;
    naqi: number;
    category: AqiCategory;
    pm25: number | null;
    pm10: number | null;
    lastUpdated: string;
    source: string;
  };
  model: string;
  generatedAt: string;
}

export interface SampleScenario {
  id: string;
  label: string;
  badge: string;
  description: string;
  locationId: string;
  profile: UserProfileId;
  routineWindow: RoutineWindowId;
}
