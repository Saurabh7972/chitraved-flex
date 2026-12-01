import { NextResponse } from "next/server";
import { getDb, getMeta, getStorageMode } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDb();
    const enquiryRes = await db.execute("SELECT COUNT(*) as total FROM enquiries");
    const reviewRes = await db.execute(
      "SELECT COUNT(*) as total FROM reviews WHERE is_visible = 1"
    );

    return NextResponse.json({
      ok: true,
      service: "Chitraved Flex Printing API",
      storageMode: getStorageMode(),
      enquiries: Number(enquiryRes.rows[0]?.total || 0),
      reviews: Number(reviewRes.rows[0]?.total || 0),
      lastReviewsSync: await getMeta("last_reviews_sync"),
      syncMode: (await getMeta("sync_mode")) || "cached_store",
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Database error" },
      { status: 500 }
    );
  }
}
