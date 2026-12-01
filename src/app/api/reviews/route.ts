import { NextResponse } from "next/server";
import { getReviewsData } from "@/lib/google-reviews";

export async function GET() {
  try {
    const payload = await getReviewsData();
    return NextResponse.json(payload);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load reviews" },
      { status: 500 }
    );
  }
}
