import { NextResponse } from "next/server";
import { fetchHotelsByLocation } from "@/lib/googlePlaces";

interface APIHotel {
  id: string;
  name: string;
  address: string;
  rating: number | "N/A";
  photo: string | null;
}

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;

  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") || "Bangalore";

  const hotels = await fetchHotelsByLocation(city);

  const hotel = hotels.find((h: APIHotel) => String(h.id) === String(id));

  if (!hotel) {
    return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
  }

  return NextResponse.json(hotel);
}
