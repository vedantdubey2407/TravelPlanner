import { getLocationImage } from "./getImage";
const API_KEY = process.env.GOOGLE_PLACES_KEY!;

export async function fetchRestaurantsByLocation(query: string) {
  if (!API_KEY) {
    console.warn("⚠️ Missing GOOGLE_PLACES_KEY");
    return [];
  }

  // 1) Search for places
  const searchRes = await fetch(
    `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
      query + " top rated restaurants"
    )}&key=${API_KEY}`
  );
  const search = await searchRes.json();

  if (!search.results?.length) return [];

  const photoURL = (ref?: string) =>
    ref
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photo_reference=${ref}&key=${API_KEY}`
      : null;

  // 2) Loop results and get full details
  const results = await Promise.all(
    search.results.slice(0, 10).map(async (place: any) => {
      // ✅ --- START OF UPDATE ---
      const fields = [
        "place_id",
        "name",
        "rating",
        "photos",
        "formatted_address",
        "opening_hours",
        "website",
        "formatted_phone_number",
        "geometry", // <-- ADDED THIS
        "price_level", // <-- ADDED THIS
      ];
      // ✅ --- END OF UPDATE ---

      const detailsRes = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${
          place.place_id
        }&fields=${fields.join(",")}&key=${API_KEY}`
      );
      const details = await detailsRes.json();
      const placeDetails = details.result;

      if (!placeDetails) {
        return null;
      }

      let image = photoURL(placeDetails.photos?.[0]?.photo_reference);
      let author = null,
        author_url = null,
        download_location = null;

      if (!image) {
        const fallback = await getLocationImage(
          `${placeDetails.name} ${query}`
        );
        if (fallback?.url) {
          image = fallback.url;
          author = fallback.meta?.author ?? null;
          author_url = fallback.meta?.author_url ?? null;
          download_location = fallback.meta?.download_location ?? null;
        }
      }

      if (!image) {
        image = "https://placehold.co/800x600?text=No+Image";
      }

      // ✅ --- START OF UPDATE ---
      return {
        id: placeDetails.place_id,
        name: placeDetails.name,
        address: placeDetails.formatted_address ?? "Address not available",
        rating: placeDetails.rating ?? "N/A",
        photo: image,
        author,
        author_url,
        download_location,
        opening_hours: placeDetails.opening_hours ?? null,
        website: placeDetails.website ?? null,
        formatted_phone_number: placeDetails.formatted_phone_number ?? null,
        geometry: placeDetails.geometry ?? null, // <-- ADDED THIS
        price_level: placeDetails.price_level ?? null, // <-- ADDED THIS
      };
      // ✅ --- END OF UPDATE ---
    })
  );

  return results.filter(Boolean);
}