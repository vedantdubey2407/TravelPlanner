export const dynamic = "force-dynamic"; // ✅ Required to stop response caching

import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { getDestinationData } from "../shared";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function GET(req: Request, context: any) {
  // ✅ params is a Promise → must await it
  const { name } = await context.params;
  const placeName = decodeURIComponent(name);

  // ✅ Bump cache key (v9 to break ALL stale data)
  const cacheKey = `destination_details_full_v11_${placeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")}`;

  // ✅ Try cached result
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      console.log("✅ Cache HIT:", placeName);
      return NextResponse.json(cached);
    }
  } catch (err) {
    console.warn("⚠️ Redis READ failed:", err);
  }

  console.log("📦 Cache MISS → Fetching fresh:", placeName);
  const result = await getDestinationData(placeName);

  if (!result) {
    return NextResponse.json({ error: "Destination not found" }, { status: 404 });
  }

  // ✅ Save to cache
  try {
    await redis.set(cacheKey, result, { ex: 3600 });
  } catch (err) {
    console.warn("⚠️ Redis WRITE failed:", err);
  }

  return NextResponse.json(result);
}
