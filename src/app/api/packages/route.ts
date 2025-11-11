import { NextResponse } from "next/server";
import { getPackages } from "@/lib/travelData";

export async function GET() {
  try {
    const packages = await getPackages();
    return NextResponse.json(packages);
  } catch (error) {
    const err = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Error fetching packages:", err);

    return NextResponse.json(
      { error: "Failed to fetch packages" },
      { status: 500 }
    );
  }
}
