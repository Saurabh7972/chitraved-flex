import { NextRequest, NextResponse } from "next/server";
import { getReviewsData, syncGoogleReviews } from "@/lib/google-reviews";

export async function POST(request: NextRequest) {
  try {
    // Allow public refresh or admin-triggered force sync
    const adminHeader = request.headers.get("x-admin-passcode");
    const expected = process.env.ADMIN_PASSCODE || "chitraved2026";
    const isAdmin = Boolean(adminHeader && adminHeader === expected);

    const result = await syncGoogleReviews({ force: isAdmin || true });
    const data = await getReviewsData();

    return NextResponse.json({
      ...result,
      ...data,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to sync reviews" },
      { status: 500 }
    );
  }
}
