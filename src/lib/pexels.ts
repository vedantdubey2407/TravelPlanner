const PEXELS_API_KEY = process.env.PEXELS_API_KEY;

export async function fetchPexelsImage(query: string): Promise<{
  url: string | null;
  meta: {
    author: string | null;
    author_url: string | null;
    download_location: string | null;
  } | null;
} | null> {
  if (!PEXELS_API_KEY) return null;

  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`,
      { headers: { Authorization: PEXELS_API_KEY }, cache: "no-store" }
    );

    const data = await res.json();
    const img = data.photos?.[0];
    if (!img) return null;

    return {
      url: img.src?.large ?? img.src?.original ?? null,
      meta: {
        author: img.photographer ?? null,
        author_url: img.photographer_url ?? null,
        download_location: null,
      }
    };
  } catch {
    return null;
  }
}
