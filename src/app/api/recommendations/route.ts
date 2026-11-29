import { NextRequest, NextResponse } from "next/server";
import { generateTailoredRecommendations } from "@/lib/gemini";
import {
  LiveAqiData,
  RoutineWindowId,
  UserProfileId,
} from "@/lib/types";

interface RecommendationRequestBody {
  aqi?: LiveAqiData;
  profileId?: UserProfileId;
  routineWindowId?: RoutineWindowId;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RecommendationRequestBody;

    if (!body.aqi || typeof body.aqi.naqi !== "number") {
      return NextResponse.json(
        { error: "Verified live AQI payload is required." },
        { status: 400 }
      );
    }

    if (!body.profileId || !body.routineWindowId) {
      return NextResponse.json(
        { error: "profileId and routineWindowId are required." },
        { status: 400 }
      );
    }

    const recommendations = await generateTailoredRecommendations({
      aqi: body.aqi,
      profileId: body.profileId,
      routineWindowId: body.routineWindowId,
    });

    return NextResponse.json(recommendations);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate tailored recommendations.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
