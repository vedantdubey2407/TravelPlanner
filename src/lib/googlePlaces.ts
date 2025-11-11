// C:\review3\src\lib\googlePlaces.ts
const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_KEY;
if (!GOOGLE_API_KEY) {
  throw new Error("❌ Missing GOOGLE_PLACES_KEY in .env.local");
}

const PLACES_API_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK =
  "places.id,places.displayName,places.formattedAddress,places.rating,places.photos";

function getPhotoUrl(photoName: string): string | null {
  return photoName
    ? `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=800&key=${GOOGLE_API_KEY}`
    : null;
}

async function searchPlaces(query: string) {
  try {
    const res = await fetch(PLACES_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": GOOGLE_API_KEY as string, // ✅ FIXED: explicit type
        "X-Goog-FieldMask": FIELD_MASK,
      } satisfies HeadersInit, // ✅ FIXED: ensures correct typing
      body: JSON.stringify({ textQuery: query }),
      cache: "no-store",
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      console.error("❌ Google Places API Error:", err || res.statusText);
      return { places: [] };
    }

    return await res.json();
  } catch (error) {
    console.error("❌ Google Places Fetch Error:", error);
    return { places: [] };
  }
}

export async function fetchAttractions(location: string) {
  const data = await searchPlaces(`tourist attractions in ${location}`);
  return (
    data.places?.map((place: any) => ({
      id: place.id,
      name: place.displayName?.text ?? "Unknown Place",
      address: place.formattedAddress ?? location,
      rating: place.rating ?? "N/A",
      photo: place.photos?.[0]?.name
        ? getPhotoUrl(place.photos[0].name)
        : null,
    })) ?? []
  );
}

export async function fetchHotelsByLocation(location: string) {
  const data = await searchPlaces(`hotels in ${location}`);
  return (
    data.places?.map((place: any) => ({
      id: place.id,
      name: place.displayName?.text ?? "Unnamed Hotel",
      address: place.formattedAddress ?? location,
      rating: place.rating ?? "N/A",
      photo: place.photos?.[0]?.name
        ? getPhotoUrl(place.photos[0].name)
        : null,
    })) ?? []
  );
}
