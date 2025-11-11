// C:\review3\src\app\api\googlePlaces\route.ts
import { NextResponse } from "next/server";
import { fetchAttractions } from "@/lib/googlePlaces";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "Query parameter required" }, { status: 400 });
  }

  try {
    const places = await fetchAttractions(query);
    return NextResponse.json({ results: places });
  } catch (error) {
    console.error("❌ Google Places Error:", error);
    return NextResponse.json({ error: "Failed to fetch places" }, { status: 500 });
  }
}
