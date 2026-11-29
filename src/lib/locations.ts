import {
  IndianLocation,
  RoutineWindowOption,
  SampleScenario,
  UserProfileOption,
} from "./types";

export const PRESET_LOCATIONS: IndianLocation[] = [
  {
    id: "delhi-anand-vihar",
    name: "Delhi",
    area: "Anand Vihar / East Delhi",
    state: "Delhi NCR",
    latitude: 28.6469,
    longitude: 77.3164,
  },
  {
    id: "delhi-cp",
    name: "New Delhi",
    area: "Connaught Place",
    state: "Delhi NCR",
    latitude: 28.6315,
    longitude: 77.2167,
  },
  {
    id: "noida-sec62",
    name: "Noida",
    area: "Sector 62",
    state: "Uttar Pradesh",
    latitude: 28.6279,
    longitude: 77.3649,
  },
  {
    id: "gurugram-dlf",
    name: "Gurugram",
    area: "DLF Phase 3 / Cyber City",
    state: "Haryana",
    latitude: 28.495,
    longitude: 77.0895,
  },
  {
    id: "kolkata-ballygunge",
    name: "Kolkata",
    area: "Ballygunge",
    state: "West Bengal",
    latitude: 22.5354,
    longitude: 88.3643,
  },
  {
    id: "mumbai-bkc",
    name: "Mumbai",
    area: "Bandra Kurla Complex",
    state: "Maharashtra",
    latitude: 19.0653,
    longitude: 72.8682,
  },
  {
    id: "bengaluru-indiranagar",
    name: "Bengaluru",
    area: "Indiranagar / Central",
    state: "Karnataka",
    latitude: 12.9784,
    longitude: 77.6408,
  },
  {
    id: "chennai-tnagar",
    name: "Chennai",
    area: "T. Nagar",
    state: "Tamil Nadu",
    latitude: 13.0418,
    longitude: 80.2341,
  },
  {
    id: "hyderabad-banjara",
    name: "Hyderabad",
    area: "Banjara Hills",
    state: "Telangana",
    latitude: 17.4156,
    longitude: 78.4347,
  },
  {
    id: "pune-shivajinagar",
    name: "Pune",
    area: "Shivajinagar",
    state: "Maharashtra",
    latitude: 18.5308,
    longitude: 73.8475,
  },
];

export const USER_PROFILES: UserProfileOption[] = [
  {
    id: "family",
    label: "Family with Young Children",
    shortLabel: "Family & Kids",
    description:
      "Prioritizes school-run timing, children's lung sensitivity, and safe indoor play.",
  },
  {
    id: "senior",
    label: "Senior Citizen",
    shortLabel: "Senior Citizen",
    description:
      "Protects cardiovascular & respiratory health with low-exertion outdoor windows.",
  },
  {
    id: "commuter",
    label: "Daily Commuter",
    shortLabel: "Daily Commuter",
    description:
      "Optimizes transit mode, peak-traffic avoidance, mask choice, and trip chaining.",
  },
  {
    id: "student_fitness",
    label: "Student / Fitness",
    shortLabel: "Student / Fitness",
    description:
      "Balances outdoor workouts, campus travel, and high-ventilation exercise risks.",
  },
];

export const ROUTINE_WINDOWS: RoutineWindowOption[] = [
  {
    id: "morning",
    label: "Morning",
    timeRange: "6:00 AM – 11:00 AM",
    description: "School runs, morning walks, early office commute",
  },
  {
    id: "afternoon",
    label: "Afternoon",
    timeRange: "11:00 AM – 4:00 PM",
    description: "Midday errands, best thermal dispersion window",
  },
  {
    id: "evening",
    label: "Evening / Commute",
    timeRange: "4:00 PM – 9:00 PM",
    description: "Rush-hour traffic, sunset inversion, return commute",
  },
];

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: "delhi-commuter-evening",
    label: "Delhi Smog · Commuter",
    badge: "High-Exposure Test",
    description: "Anand Vihar evening rush-hour commute with live NCR readings",
    locationId: "delhi-anand-vihar",
    profile: "commuter",
    routineWindow: "evening",
  },
  {
    id: "noida-family-morning",
    label: "Noida · Family & Kids",
    badge: "School Run",
    description: "Sector 62 morning routine for households with young children",
    locationId: "noida-sec62",
    profile: "family",
    routineWindow: "morning",
  },
  {
    id: "kolkata-senior-afternoon",
    label: "Kolkata · Senior Citizen",
    badge: "Respiratory Care",
    description: "Ballygunge afternoon window for low-risk outdoor errands",
    locationId: "kolkata-ballygunge",
    profile: "senior",
    routineWindow: "afternoon",
  },
  {
    id: "bengaluru-fitness-morning",
    label: "Bengaluru · Fitness",
    badge: "Active Lifestyle",
    description: "Indiranagar morning workout & eco-friendly campus/work commute",
    locationId: "bengaluru-indiranagar",
    profile: "student_fitness",
    routineWindow: "morning",
  },
];
