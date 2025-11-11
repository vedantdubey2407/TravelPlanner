import { NextResponse } from "next/server";
import { searchFlights } from "@/lib/flights"; // Your new lib function

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const origin = searchParams.get("origin");
  const destination = searchParams.get("destination");

  if (!origin || !destination) {
    return NextResponse.json(
      { error: "Origin and destination are required" },
      { status: 400 }
    );
  }

  try {
    // Call the new Amadeus search function
    const flights = await searchFlights(origin, destination);
    return NextResponse.json({ flights });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch flights" },
      { status: 500 }
    );
  }
}