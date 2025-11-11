import fs from "fs";
import path from "path";
import sharp from "sharp";
import { redis } from "./redis";
import { fetchUnsplashImageWithMeta } from "./unsplash";
import { fetchPexelsImage } from "./pexels";

export interface CachedImage {
  url: string | null;
  meta: {
    author: string | null;
    author_url: string | null;
    download_location: string | null;
  } | null;
}

const CACHE_DIR = path.join(process.cwd(), "public", "cache-images");
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

export async function fetchCachedImage(query: string): Promise<CachedImage> {
  if (!query?.trim()) return { url: null, meta: null };

  const key = query.toLowerCase().replace(/[^a-z0-9]/g, "_");
  const localPath = path.join(CACHE_DIR, `${key}.webp`);
  const publicUrl = `/cache-images/${key}.webp`;

  // 1) Try Redis cache (metadata + path)
  const cached = await redis.get<CachedImage>(`img_v2_${key}`);
  if (cached?.url) return cached;

  // 2) If local file exists, return it (no metadata)
  if (fs.existsSync(localPath)) {
    return { url: publicUrl, meta: null };
  }

  // 3) Try Unsplash
  let fetched = await fetchUnsplashImageWithMeta(query);

  // 4) If failed → Try Pexels
  if (!fetched?.url) {
    fetched = await fetchPexelsImage(query);
  }

  // 5) If still no image → Return placeholder
  if (!fetched?.url) {
    return { url: "https://placehold.co/800x600?text=No+Image", meta: null };
  }

  // 6) Save optimized image locally
  try {
    const imgBuffer = await fetch(fetched.url).then(r => r.arrayBuffer());
    await sharp(Buffer.from(imgBuffer)).webp().toFile(localPath);
  } catch (err) {
    console.error("⚠️ Could not optimize/store image:", err);
    return fetched;
  }

  // 7) Save metadata to Redis
  const finalResult: CachedImage = { url: publicUrl, meta: fetched.meta };
  await redis.set(`img_v2_${key}`, finalResult, { ex: 60 * 60 * 24 * 7 });

  return finalResult;
}
