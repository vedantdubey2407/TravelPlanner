"use client";

import { useEffect, useState } from "react";
// ✅ Import path is correct
import { HotelCard } from "@/app/components/HotelCard";

interface Hotel {
  id: string;
  name: string;
  address?: string;
  photo?: string | null;
  rating?: number | "N/A";
  priceRange?: string;
  description?: string;
}

export default function HotelsPage() {
  const [hotels, setHotels] = useState<Hotel[]>([]);

  // --- Debouncing Implementation (This code is correct) ---
  const [inputValue, setInputValue] = useState("Bangalore");
  const [location, setLocation] = useState("Bangalore");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ... (Your debouncing useEffect is correct) ...
  useEffect(() => {
    const timerId = setTimeout(() => {
      if (inputValue.trim()) {
        setLocation(inputValue);
      }
    }, 500); // 500ms delay

    return () => {
      clearTimeout(timerId);
    };
  }, [inputValue]);

  // Fetches data when the *debounced* location changes
  useEffect(() => {
    if (!location) {
      setHotels([]);
      return;
    }

    async function loadHotels() {
      setLoading(true);
      setError(null); // Clear previous errors
      try {
        const res = await fetch(`/api/hotels?location=${location}`);
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          throw new Error(
            err?.details || res.statusText || "Failed to fetch hotels"
          );
        }

        // data is an array from the API like [{ id, displayName: {text: "..."}, ... }]
        const data = await res.json();

        if (!Array.isArray(data)) {
          console.error("Invalid data format received:", data);
          throw new Error("Invalid data format from API.");
        }

        // ✅ FIX: Use the correct "Places API (New)" property names
        const formatted = data.map((h: any) => ({
          id: String(h.id),
          name: h.name, // The API route provides 'name' as a string now
          address: h.address || "Unknown location", // The API route provides 'address' as a string
          rating: h.rating ?? "N/A",
          photo: h.photo || null,
          priceRange: h.priceRange || "₹3,000 - ₹7,000",
          description: h.description || "A comfortable stay awaits you.",
        }));

        setHotels(formatted);
      } catch (error: any) {
        console.error("Error fetching hotels:", error);
        setError(error.message || "An unknown error occurred.");
        setHotels([]);
      } finally {
        setLoading(false);
      }
    }

    loadHotels();
  }, [location]); // Correct dependency

  return (
    <section className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
      <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-white">
        Hotels in {location}
      </h1>

      <input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="border p-3 rounded-lg mb-6 w-full max-w-md text-black dark:text-white bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Enter city name..."
      />

      {loading && (
        <p className="text-gray-600 dark:text-gray-400">Loading hotels...</p>
      )}

      {error && (
        <p className="text-red-500 dark:text-red-400">Error: {error}</p>
      )}

      {!loading && !error && hotels.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hotels.map((h) => (
            // The error is fixed because the 'h' object
            // now has 'name' and 'address' as strings
            <HotelCard key={h.id} hotel={h} />
          ))}
        </div>
      )}

      {!loading && !error && hotels.length === 0 && (
        <p className="text-gray-500 dark:text-gray-400">
          {location
            ? `No hotels found for ${location}.`
            : "Enter a location to search."}
        </p>
      )}
    </section>
  );
}