// C:\review3\src\app\api\hotels\route.ts
import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

const PLACES_API_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK =
  "places.id,places.displayName,places.formattedAddress,places.rating,places.photos";

function getPhotoUrl(photoName: string, apiKey: string): string | null {
  return photoName
    ? `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=800&key=${apiKey}`
    : null;
}

export async function GET(req: Request) {
  try {
    const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_KEY;
    const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
    const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!GOOGLE_API_KEY || !REDIS_URL || !REDIS_TOKEN) {
      throw new Error("❌ Missing GOOGLE_PLACES_KEY or Redis credentials in .env.local");
    }

    const redis = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });

    const { searchParams } = new URL(req.url);
    const location = searchParams.get("location") || "Bangalore";

    const cacheKey = `hotels_v2_${location.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;

    // ✅ Try cache first
    const cached = await redis.get(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    // ✅ Fetch from Google Places
    const res = await fetch(PLACES_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_API_KEY as string, // ✅ FIX
        "X-Goog-FieldMask": FIELD_MASK,
      } satisfies HeadersInit, // ✅ FIX
      body: JSON.stringify({
        textQuery: `hotels in ${location}`, // ✅ FIX: No double encode
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(
        `Google API request failed: ${errorData?.error?.message || res.statusText}`
      );
    }

    const data = await res.json();

    if (!data.places || data.places.length === 0) {
      await redis.set(cacheKey, [], { ex: 600 });
      return NextResponse.json([]);
    }

    // ✅ Normalize structure
    const hotels = data.places.map((hotel: any) => ({
      id: hotel.id,
      name: hotel.displayName?.text ?? "Unknown Hotel",
      address: hotel.formattedAddress ?? location,
      rating: hotel.rating ?? "N/A",
      photo: hotel.photos?.[0]?.name
        ? getPhotoUrl(hotel.photos[0].name, GOOGLE_API_KEY)
        : null,
    }));

    // ✅ Cache for 1 hour
    await redis.set(cacheKey, hotels, { ex: 3600 });

    return NextResponse.json(hotels);

  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Failed to fetch hotels:", errorMessage);

    return NextResponse.json(
      { error: "Failed to fetch hotels", details: errorMessage },
      { status: 500 }
    );
  }
}
