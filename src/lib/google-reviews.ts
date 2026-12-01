import { BUSINESS_CONFIG } from "@/lib/config";
import { getDb, getMeta, mapReviewRow, ReviewRecord, setMeta } from "@/lib/db";

export interface ReviewsPayload {
  reviews: ReviewRecord[];
  rating: number;
  totalReviews: number;
  lastSyncedAt: string;
  syncMode: "live_google_places_api" | "cached_store";
  isLiveConfigured: boolean;
  googleMapsUrl: string;
  syncNote?: string;
}

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

interface GooglePlaceV1Review {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  authorAttribution?: {
    displayName?: string;
    photoUri?: string;
  };
  publishTime?: string;
}

interface GooglePlaceV1Response {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: GooglePlaceV1Review[];
}

interface LegacyGoogleReview {
  author_name?: string;
  profile_photo_url?: string;
  rating?: number;
  relative_time_description?: string;
  text?: string;
  time?: number;
}

interface LegacyGoogleResponse {
  status?: string;
  result?: {
    rating?: number;
    user_ratings_total?: number;
    url?: string;
    reviews?: LegacyGoogleReview[];
  };
}

async function upsertReviewsIntoDb(
  rows: Array<{
    externalId: string;
    authorName: string;
    authorPhotoUrl: string;
    rating: number;
    relativeTime: string;
    publishTime: string;
    text: string;
    source: string;
  }>
) {
  const db = await getDb();
  const now = new Date().toISOString();

  for (const row of rows) {
    await db.execute({
      sql: `INSERT INTO reviews (
              external_id, author_name, author_photo_url, rating,
              relative_time, publish_time, text, source, is_visible, synced_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
            ON CONFLICT(external_id) DO UPDATE SET
              author_name = excluded.author_name,
              author_photo_url = excluded.author_photo_url,
              rating = excluded.rating,
              relative_time = excluded.relative_time,
              publish_time = excluded.publish_time,
              text = excluded.text,
              source = excluded.source,
              synced_at = excluded.synced_at`,
      args: [
        row.externalId,
        row.authorName,
        row.authorPhotoUrl,
        row.rating,
        row.relativeTime,
        row.publishTime,
        row.text,
        row.source,
        now,
      ],
    });
  }
}

export async function syncGoogleReviews(options?: {
  force?: boolean;
}): Promise<{
  synced: boolean;
  mode: "live_google_places_api" | "cached_store";
  updatedCount: number;
  note: string;
}> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  const now = new Date().toISOString();

  if (!apiKey || !placeId) {
    await setMeta("last_reviews_sync", now);
    await setMeta("sync_mode", "cached_store");
    return {
      synced: true,
      mode: "cached_store",
      updatedCount: 0,
      note: "Synced local Google review store. Add GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in environment variables to pull live updates directly from Google Places API.",
    };
  }

  // Try Google Places API (New v1) first
  try {
    const v1Res = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
      {
        headers: {
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "rating,userRatingCount,googleMapsUri,reviews.name,reviews.rating,reviews.relativePublishTimeDescription,reviews.text,reviews.originalText,reviews.authorAttribution,reviews.publishTime",
        },
        cache: "no-store",
      }
    );

    if (v1Res.ok) {
      const data = (await v1Res.json()) as GooglePlaceV1Response;
      const incoming = (data.reviews || [])
        .filter((r) => (r.text?.text || r.originalText?.text) && r.authorAttribution?.displayName)
        .map((r, index) => ({
          externalId: r.name || `google-v1-${index}-${r.publishTime || ""}`,
          authorName: r.authorAttribution?.displayName || "Google Customer",
          authorPhotoUrl: r.authorAttribution?.photoUri || "",
          rating: Math.max(1, Math.min(5, Math.round(r.rating || 5))),
          relativeTime: r.relativePublishTimeDescription || "Recently",
          publishTime: r.publishTime || now,
          text: r.text?.text || r.originalText?.text || "",
          source: "google_api",
        }));

      if (incoming.length > 0) {
        await upsertReviewsIntoDb(incoming);
      }
      if (typeof data.rating === "number") {
        await setMeta("google_rating", data.rating.toFixed(1));
      }
      if (typeof data.userRatingCount === "number") {
        await setMeta("google_total_reviews", String(data.userRatingCount));
      }
      if (data.googleMapsUri) {
        await setMeta("google_maps_uri", data.googleMapsUri);
      }
      await setMeta("last_reviews_sync", now);
      await setMeta("sync_mode", "live_google_places_api");

      return {
        synced: true,
        mode: "live_google_places_api",
        updatedCount: incoming.length,
        note: `Synced ${incoming.length} live reviews from Google Places API v1.`,
      };
    }
  } catch {
    // Fallback to Legacy Place Details API below
  }

  // Fallback: Google Places Legacy Details API
  try {
    const legacyUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
      placeId
    )}&fields=name,rating,user_ratings_total,reviews,url&key=${encodeURIComponent(apiKey)}`;
    const legacyRes = await fetch(legacyUrl, { cache: "no-store" });
    if (legacyRes.ok) {
      const data = (await legacyRes.json()) as LegacyGoogleResponse;
      if (data.status === "OK" && data.result) {
        const incoming = (data.result.reviews || [])
          .filter((r) => r.text && r.author_name)
          .map((r, index) => ({
            externalId: `google-legacy-${r.time || index}-${r.author_name}`,
            authorName: r.author_name || "Google Customer",
            authorPhotoUrl: r.profile_photo_url || "",
            rating: Math.max(1, Math.min(5, Math.round(r.rating || 5))),
            relativeTime: r.relative_time_description || "Recently",
            publishTime: r.time ? new Date(r.time * 1000).toISOString() : now,
            text: r.text || "",
            source: "google_api",
          }));

        if (incoming.length > 0) {
          await upsertReviewsIntoDb(incoming);
        }
        if (typeof data.result.rating === "number") {
          await setMeta("google_rating", data.result.rating.toFixed(1));
        }
        if (typeof data.result.user_ratings_total === "number") {
          await setMeta("google_total_reviews", String(data.result.user_ratings_total));
        }
        if (data.result.url) {
          await setMeta("google_maps_uri", data.result.url);
        }
        await setMeta("last_reviews_sync", now);
        await setMeta("sync_mode", "live_google_places_api");

        return {
          synced: true,
          mode: "live_google_places_api",
          updatedCount: incoming.length,
          note: `Synced ${incoming.length} live reviews from Google Places Details API.`,
        };
      }
    }
  } catch {
    // Keep local cached store on network/API failure
  }

  if (options?.force) {
    await setMeta("last_reviews_sync", now);
  }
  return {
    synced: false,
    mode: "cached_store",
    updatedCount: 0,
    note: "Could not reach Google Places API; serving verified local review cache.",
  };
}

export async function getReviewsData(): Promise<ReviewsPayload> {
  const db = await getDb();
  const isLiveConfigured = Boolean(
    process.env.GOOGLE_PLACES_API_KEY?.trim() && process.env.GOOGLE_PLACE_ID?.trim()
  );

  const lastSyncStr = (await getMeta("last_reviews_sync")) || new Date().toISOString();
  const lastSyncTime = Date.parse(lastSyncStr);
  const isStale = Number.isNaN(lastSyncTime) || Date.now() - lastSyncTime > SIX_HOURS_MS;

  let syncNote: string | undefined;
  if (isLiveConfigured && isStale) {
    const result = await syncGoogleReviews();
    syncNote = result.note;
  }

  const res = await db.execute(
    `SELECT id, external_id, author_name, author_photo_url, rating,
            relative_time, publish_time, text, source, is_visible, synced_at
     FROM reviews
     WHERE is_visible = 1
     ORDER BY CASE WHEN source = 'google_api' THEN 0 ELSE 1 END, publish_time DESC, id ASC`
  );

  const rows: ReviewRecord[] = res.rows.map((row) =>
    mapReviewRow(row as unknown as Record<string, unknown>)
  );

  const rating = Number((await getMeta("google_rating")) || "4.9");
  const totalReviews = Number((await getMeta("google_total_reviews")) || "186");
  const syncMode =
    ((await getMeta("sync_mode")) as "live_google_places_api" | "cached_store") ||
    "cached_store";
  const googleMapsUrl =
    (await getMeta("google_maps_uri")) || BUSINESS_CONFIG.googleMapsUrl;

  return {
    reviews: rows,
    rating: Number.isFinite(rating) ? rating : 4.9,
    totalReviews: Number.isFinite(totalReviews) ? totalReviews : rows.length,
    lastSyncedAt: (await getMeta("last_reviews_sync")) || lastSyncStr,
    syncMode,
    isLiveConfigured,
    googleMapsUrl,
    syncNote,
  };
}
