// C:\review3\src\app\api\unsplash\route.ts
import { NextResponse } from "next/server";
import { getLocationImage } from "@/lib/getImage";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  const img = await getLocationImage(query);

  return NextResponse.json({
    url: img?.url ?? null,
    author: img?.meta?.author ?? null,
    author_url: img?.meta?.author_url ?? null,
    fallback: !img?.url
  });
}
