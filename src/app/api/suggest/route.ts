import { NextResponse } from "next/server";
import { settle } from "@/lib/http";
import { suggestPlaces } from "@/lib/services/geocode";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 80) return NextResponse.json([]);
  const results = await settle(suggestPlaces(q), [], "suggest");
  return NextResponse.json(results, { headers: { "Cache-Control": "public, max-age=3600" } });
}
