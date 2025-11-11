// C:\review3\src\lib\travelData.ts
import { getLocationImage } from "./getImage";
import { fetchHotelsByLocation } from "./googlePlaces";
import { Destination } from "../types/destination";

async function getFormattedImage(query: string) {
  const img = await getLocationImage(query);
  return {
    url: img?.url ?? null,
    author: img?.meta?.author ?? null,
    author_url: img?.meta?.author_url ?? null,
    download_location: img?.meta?.download_location ?? null,
  };
}

/**
 * ✅ HOTEL FETCHER
 */
export async function fetchHotels(location: string = "Goa, India"): Promise<Destination[]> {
  const hotels = await fetchHotelsByLocation(location);

  if (hotels.length > 0) {
    return await Promise.all(
      hotels.map(async (h: any, index: number): Promise<Destination> => ({
        id: index + 1,
        name: h.name,
        location: h.address,
        rating: h.rating,
        priceRange: "₹3,000 - ₹7,000",
        image: await getFormattedImage(h.name),
        description: `Comfortable stay near ${location}.`,
      }))
    );
  }

  return [];
}

/**
 * ✅ TRAVEL PACKAGES (used in /api/packages)
 * These are NOT from Google — They are preset data with real images.
 */
export async function getPackages(): Promise<Destination[]> {
  return [
    {
      id: 1,
      name: "Goa Beach Escape",
      location: "Goa, India",
      priceRange: "₹12,000",
      rating: 4.8,
      image: await getFormattedImage("Goa beach"),
      description: "Relax on golden beaches, sunsets, and nightlife vibes along Goa’s tropical coast.",
    },
    {
      id: 2,
      name: "Himalayan Adventure",
      location: "Manali, India",
      priceRange: "₹15,500",
      rating: 4.6,
      image: await getFormattedImage("Himalayan mountains snow"),
      description: "Explore snow-capped peaks, river valleys, trekking trails, and cozy mountain cafes.",
    },
    {
      id: 3,
      name: "City Lights Tour",
      location: "Bangalore, India",
      priceRange: "₹9,800",
      rating: 4.4,
      image: await getFormattedImage("Bangalore skyline night"),
      description: "Experience nightlife, gardens, cafes, and modern tech culture in Bangalore.",
    },
  ];
}
