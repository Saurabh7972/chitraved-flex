import { StorefrontClient } from "@/components/StorefrontClient";
import { getReviewsData } from "@/lib/google-reviews";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const reviewsData = await getReviewsData();
  return <StorefrontClient initialReviews={reviewsData} />;
}
