import { fetchCachedImage, CachedImage } from "./cacheImage"; // Import type

/**
 * Returns the FULL image object (URL + metadata).
 * The API layer will decide what to do with it.
 */
export async function getLocationImage(query: string): Promise<CachedImage> {
  const result = await fetchCachedImage(query);

  if (!result.url) {
    return {
      url: "https://placehold.co/800x600?text=No+Image+Found",
      meta: null,
    };
  }
  
  return result;
}