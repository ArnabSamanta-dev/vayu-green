# Vayu-Green — Urban Air Quality Assistant

Built for **Hack2skill PromptWars Challenge 6**, **Vayu-Green (Urban Air Quality Assistant)** helps residents of Indian cities make fast, low-emission daily decisions by pairing verified real-time air quality telemetry with **Gemini 2.5 Flash** recommendations.

---

## Problem Statement

Urban residents in India face rapidly shifting air quality across neighborhoods and times of day, yet most AQI apps only show raw numbers without telling families, seniors, commuters, or students *what to change right now*. Conversely, ungrounded LLM responses risk hallucinating AQI readings or giving generic advice.

**Vayu-Green** solves this by strictly grounding every Gemini recommendation in live, timestamped pollutant measurements and tailoring actionable guidance across three core pillars.

---

## Architecture & Core Pipeline

### 1. Live AQI Data Pipeline (Zero Hardcoded / Fake Numbers)
- **Upstream Live Source**: Server-side Next.js route (`/api/aqi`) queries the public **Open-Meteo Air Quality API** (`CAMS/ECMWF` live feed) for `PM2.5`, `PM10`, `NO₂`, `SO₂`, `O₃`, `CO`, and `US AQI`, plus `/api/locations` for live Indian city geocoding (`countryCode=IN`).
- **Indian CPCB NAQI Calculation**: `src/lib/naqi.ts` computes the official **Central Pollution Control Board (CPCB) National Air Quality Index (NAQI)** sub-indices, overall NAQI score, category (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`), and dominant pollutant.
- **Guardrails**: The UI always displays the live data source and exact last-updated timestamp (`IST`). If the upstream API fails, an explicit error state is shown—no simulated or cached AQI numbers are ever substituted.

### 2. Gemini 2.5 Flash Grounded Recommendation Engine
- **Structured Output (`responseSchema`)**: Server-side route (`/api/recommendations`) calls `gemini-2.5-flash` via `@google/genai` with a strict JSON schema and low temperature (`0.35`).
- **Strict Grounding**: Exact live pollutant values, NAQI score, category, location, and timestamp are injected into the prompt with explicit rules never to invent or extrapolate numbers.
- **3 Core Pillars**:
  1. **Low-Emission Daily Routine** — commute timing, trip combining, and outdoor vs. indoor shifts.
  2. **Indoor Air Quality Hacks** — actionable steps explaining *when* and *how* to ventilate, seal, wet-mop, or filter indoor air.
  3. **Sustainable Alternatives & Direct Impact** — eco-friendly swaps with a clear **Why & Impact** explanation of how they reduce personal exposure or urban emissions.

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── aqi/route.ts               # Server-side live AQI fetch + CPCB NAQI calculation
│   │   ├── locations/route.ts         # Indian city geocoding search
│   │   └── recommendations/route.ts   # Gemini 2.5 Flash structured recommendation endpoint
│   ├── layout.tsx                     # App metadata & fonts
│   └── page.tsx                       # Entry page rendering UrbanAirDashboard
├── components/
│   ├── UrbanAirDashboard.tsx          # Client state & request sequencing
│   ├── SampleScenarios.tsx            # 1-click evaluator scenario bar
│   ├── LocationAndProfileControls.tsx # City presets, live search, profile & routine controls
│   ├── LiveAqiPanel.tsx               # CPCB NAQI badge, pollutant tiles, source & timestamp
│   └── RecommendationPillars.tsx      # 3-pillar structured Gemini output + grounding footer
└── lib/
    ├── types.ts                       # Shared TypeScript interfaces
    ├── locations.ts                   # Indian city presets, profiles, routines & scenarios
    ├── naqi.ts                        # Official CPCB NAQI sub-index breakpoint calculator
    ├── aqi.ts                         # Open-Meteo Air Quality & Geocoding API clients
    └── gemini.ts                      # @google/genai prompt & JSON schema definition
```

---

## Setup & Local Run

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and set your Gemini API key:
```bash
cp .env.example .env.local
```
Required environment variables:
- `GEMINI_API_KEY` — Google Gemini API key (required for `/api/recommendations`)
- `GEMINI_MODEL` — Optional model override (defaults to `gemini-2.5-flash`)

*(No API key is required for live AQI data; Open-Meteo Air Quality API works out of the box.)*

### 3. Run locally & verify production build
```bash
npm run dev
npm run lint
npm run build
```
Open [http://localhost:3000](http://localhost:3000).

---

## Sample Evaluator Test Inputs

Use the **1-Click Sample Scenarios** bar in the UI or select these combinations manually:

| Test Case | City / Area | Household Profile | Routine Window |
| :--- | :--- | :--- | :--- |
| **1. High-Exposure NCR Commute** | Delhi (`Anand Vihar / East Delhi`) | Daily Commuter | Evening / Commute (`4:00 PM – 9:00 PM`) |
| **2. School-Run Household** | Noida (`Sector 62`) | Family with Young Children | Morning (`6:00 AM – 11:00 AM`) |
| **3. Respiratory Care Errands** | Kolkata (`Ballygunge`) | Senior Citizen | Afternoon (`11:00 AM – 4:00 PM`) |
