import { NextResponse } from "next/server";
import { fetchAttractionsByLocation } from "@/lib/googleAttractions";
import { fetchRestaurantsByLocation } from "@/lib/googleRestaurants";
import { fetchHotelsByLocation } from "@/lib/googlePlaces";
import { getWikipediaSummary } from "@/lib/wikipedia";
import { getLocationImage } from "@/lib/getImage";

interface Place {
  id?: string | number;
  name: string;
  address?: string;
  rating: number | "N/A";
  photo: string | null;
  author?: string | null;
  author_url?: string | null;
  download_location?: string | null;
  opening_hours?: {
    open_now: boolean;
    weekday_text: string[];
  };
  website?: string | null;
  formatted_phone_number?: string | null;
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  } | null;

  // ✅ ADDED THIS FIELD
  price_level?: number | null;
}

interface PlaceWithDescription extends Place {
  description: string;
}

interface ItineraryDay {
  day: number;
  title: string;
  places: PlaceWithDescription[];
}

async function resolveGooglePhotoUrl(
  googlePhotoUrl: string
): Promise<string | null> {
  try {
    const response = await fetch(googlePhotoUrl, {
      method: "GET",
    });

    if (!response.ok) {
      console.error(`Failed to resolve Google photo URL: ${response.status}`);
      return null;
    }
    return response.url;
  } catch (error) {
    console.error("Error resolving Google photo URL:", error);
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { destination, days = 3 } = await req.json();
    if (!destination) {
      return NextResponse.json(
        { error: "Destination is required" },
        { status: 400 }
      );
    }

    // We can type the results of our fetches
    const [places, hotels, restaurants]: [Place[], Place[], Place[]] =
      await Promise.all([
        fetchAttractionsByLocation(destination),
        fetchHotelsByLocation(destination),
        fetchRestaurantsByLocation(destination),
      ]);

    if (!places.length) {
      return NextResponse.json(
        { error: `No attractions found in ${destination}.` },
        { status: 404 }
      );
    }

    // Resolve photos for Attractions
    console.log("Resolving Google photos for all places...");
    const resolvedPlaces: Place[] = await Promise.all(
      places.map(async (place: Place) => {
        if (place.photo && place.photo.includes("maps.googleapis.com")) {
          const resolvedUrl = await resolveGooglePhotoUrl(place.photo);
          return { ...place, photo: resolvedUrl };
        }
        return place;
      })
    );
    console.log("Finished resolving all photos.");

    // Build the Itinerary
    const itinerary: ItineraryDay[] = [];
    const perDay = Math.ceil(resolvedPlaces.length / days);

    for (let d = 0; d < days; d++) {
      const today = resolvedPlaces.slice(d * perDay, (d + 1) * perDay);
      if (!today.length) continue;

      const todayWithDescriptions: PlaceWithDescription[] = await Promise.all(
        today.map(async (p) => {
          const text = await getWikipediaSummary(p.name);
          return {
            ...p, // This now includes price_level
            description: text || "A notable place to visit.",
          };
        })
      );

      itinerary.push({
        day: d + 1,
        title: `Day ${d + 1} in ${destination}`,
        places: todayWithDescriptions,
      });
    }

    // Resolve photos for Restaurants
    console.log("Resolving Google photos for all restaurants...");
    const resolvedRestaurants: Place[] = await Promise.all(
      restaurants.map(async (place: Place) => {
        if (place.photo && place.photo.includes("maps.googleapis.com")) {
          const resolvedUrl = await resolveGooglePhotoUrl(place.photo);
          return { ...place, photo: resolvedUrl };
        }
        return place;
      })
    );
    console.log("Finished resolving all restaurant photos.");

    // Resolve photos for Hotels
    console.log("Resolving Google photos for all hotels...");
    const resolvedHotels: Place[] = await Promise.all(
      hotels.map(async (place: Place) => {
        if (place.photo && place.photo.includes("maps.googleapis.com")) {
          const resolvedUrl = await resolveGooglePhotoUrl(place.photo);
          return { ...place, photo: resolvedUrl };
        }
        return place;
      })
    );
    console.log("Finished resolving all hotel photos.");

    return NextResponse.json({
      itinerary,
      places: resolvedPlaces,
      hotels: resolvedHotels,
      restaurants: resolvedRestaurants,
    });
  } catch (err) {
    console.error("❌ Trip Planner Error:", err);
    return NextResponse.json(
      { error: "Trip planning failed" },
      { status: 500 }
    );
  }
}