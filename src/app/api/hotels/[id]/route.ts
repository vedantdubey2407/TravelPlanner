// C:\review3\src\app\api\hotels\[id]\route.ts
import { NextResponse } from "next/server";
import { fetchHotelsByLocation } from "@/lib/googlePlaces";

interface APIHotel {
  id: string;
  name: string;
  address: string;
  rating: number | "N/A";
  photo: string | null;
}

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const { id } = context.params;

  // Temporarily fetch from default city (your UI already sets city in the hotels list page)
  const hotels = await fetchHotelsByLocation("Bangalore");

  // ✅ Type is now known (no more implicit any)
  const hotel = hotels.find((h: APIHotel) => String(h.id) === String(id));

  if (!hotel) {
    return NextResponse.json({ error: "Hotel not found" }, { status: 404 });
  }

  return NextResponse.json(hotel);
}
