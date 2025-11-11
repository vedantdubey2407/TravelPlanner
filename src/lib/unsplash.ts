// C:\review3\src\lib\unsplash.ts
const ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

export async function fetchUnsplashImageWithMeta(query: string): Promise<{
  url: string | null;
  meta: {
    author: string | null;
    author_url: string | null;
    download_location: string | null;
  } | null;
} | null> {
  if (!ACCESS_KEY) return null;

  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&per_page=1`,
      { headers: { Authorization: `Client-ID ${ACCESS_KEY}` }, cache: "no-store" }
    );

    if (!res.ok) return null;

    const data = await res.json();
    const img = data.results?.[0];
    if (!img) return null;

    return {
      url: img.urls?.regular ?? null,
      meta: {
        author: img.user?.name ?? null,
        author_url: img.user?.links?.html ?? null,
        download_location: img.links?.download_location ?? null,
      }
    };
  } catch {
    return null;
  }
}
