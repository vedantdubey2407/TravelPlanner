// C:\review3\src\app\api\destination\route.ts

import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { getLocationImage } from "@/lib/getImage";
import { fetchHotelsByLocation } from "@/lib/googlePlaces";
import { getWikipediaSummary } from "@/lib/wikipedia";
import { CachedImage } from "@/lib/cacheImage";

export const dynamic = "force-dynamic"; // ✅ Prevents unwanted caching

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("query") || "India").trim();

  // ✅ BUMP VERSION TO REFRESH LIST DATA
  const cacheKey = `dest_query_v11_${query
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")}`;

  // ✅ Try Cache First
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      console.log("✅ LIST Cache HIT:", query);
      return NextResponse.json(cached);
    }
  } catch (err) {
    console.warn("⚠️ Redis LIST READ failed:", err);
  }

  // ✅ Default list when query = "India"
  const baseList = ["Goa", "Manali", "Kerala", "Jaipur", "Bangalore", "Darjeeling"];
  const places = query.toLowerCase() === "india" ? baseList : [query];

  const results = await Promise.all(
    places.map(async (place) => {
      // ✅ Hotels Overview Info
      const hotels = await fetchHotelsByLocation(place);

      // ✅ Better Hero Image Query Flow (unique and scenic)
      let hero: CachedImage =
        await getLocationImage(`${place} tourism scenic`) ||
        await getLocationImage(`${place} landscape`) ||
        await getLocationImage(`${place} travel photography`) ||
        await getLocationImage(place);

      // ✅ Clean Wikipedia Summary
      const description =
        (await getWikipediaSummary(place)) ||
        `Discover ${place}, a beautiful travel destination rich in culture and experiences.`;

      return {
        id: place.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: place,
        image: hero?.url ?? null,
        hero_meta: hero?.meta ?? null,
        description,
        rating: hotels?.[0]?.rating ?? "N/A",
        location: hotels?.[0]?.address || `${place}, India`,
        hotels,
      };
    })
  );

  // ✅ Store Updated Data in Cache
  try {
    await redis.set(cacheKey, results, { ex: 3600 }); // 1 hour cache
  } catch (err) {
    console.warn("⚠️ Redis LIST WRITE failed:", err);
  }

  return NextResponse.json(results);
}
