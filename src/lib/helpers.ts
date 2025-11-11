/**
 * ✅ helpers.ts
 * Common utility functions for formatting, validation, and data transformation.
 */

/* -------------------------- 💰 PRICE FORMATTER -------------------------- */
/**
 * Format a number (or numeric string) into a price string like "₹5,499" or "$1,250".
 */
export function formatPrice(
  price: string | number,
  currency: string = "INR"
): string {
  const value = typeof price === "string" ? parseFloat(price) : price;
  if (isNaN(value)) return "N/A";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/* ---------------------------- 📍 NAME CLEANER --------------------------- */
/**
 * Clean up a string to remove extra symbols or encoding issues (for API text).
 */
export function cleanText(text: string): string {
  return text
    .replace(/[\n\r\t]+/g, " ")
    .replace(/\s\s+/g, " ")
    .replace(/[^\x20-\x7E]+/g, "")
    .trim();
}

/* -------------------------- 🖼️ FALLBACK IMAGES -------------------------- */
/**
 * Returns a fallback image if no image is found from APIs.
 */
export function getFallbackImage(type: "hotel" | "destination" | "package") {
  const fallbackMap: Record<string, string> = {
    hotel:
      "https://images.unsplash.com/photo-1501117716987-c8e1ecb2103c?auto=format&fit=crop&w=800&q=60",
    destination:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=60",
    package:
      "https://images.unsplash.com/photo-1502920917128-1aa500764b43?auto=format&fit=crop&w=800&q=60",
  };

  return fallbackMap[type] || fallbackMap.destination;
}

/* --------------------------- ⭐ RANDOM RATING ---------------------------- */
/**
 * Generate a pseudo-random rating between 3.5 and 5.0
 */
export function getRandomRating(): number {
  return parseFloat((3.5 + Math.random() * 1.5).toFixed(1));
}

/* -------------------------- 📆 RANDOM PRICE ----------------------------- */
/**
 * Generate a random price (used when APIs don't provide pricing).
 */
export function getRandomPrice(min: number = 2500, max: number = 15000): string {
  const price = Math.floor(Math.random() * (max - min + 1)) + min;
  return formatPrice(price);
}

/* --------------------------- 🧠 TEXT SHORTENER -------------------------- */
/**
 * Shorten long descriptions while preserving readability.
 */
export function shortenText(text: string, maxLength: number = 120): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

/* -------------------------- 🧩 MERGE UTILITIES -------------------------- */
/**
 * Merge data safely (e.g., combine API responses with defaults)
 */
export function safeMerge<T>(base: Partial<T>, update: Partial<T>): T {
  return { ...base, ...update } as T;
}
