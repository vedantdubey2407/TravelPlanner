"use client";

import { useEffect, useState } from "react";
// ✅ Import path is correct for a component in the same directory
import { HotelCard } from "./HotelCard";

interface Hotel {
  id: string; // we want final normalized id
  name: string;
  photo?: string | null;
  address?: string;
  rating?: number | "N/A";
  priceRange?: string;
  description?: string;
}

// This component is for a "Featured" list and its logic is correct.
export default function HotelList() {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHotels() {
      try {
        const res = await fetch(`/api/hotels?location=India`, {
          cache: "no-store",
        });

        if (!res.ok) throw new Error("Failed to fetch hotels");

        const data = await res.json();
        
        if (!Array.isArray(data)) {
           throw new Error("Invalid data format");
        }

        // Normalize API data (place_id → id)
        const formatted = data.map((h: any) => ({
          id: h.id || h.place_id, // This logic is correct
          name: h.name,
          photo: h.photo,
          address: h.address,
          rating: h.rating,
          priceRange: h.priceRange,
          description: h.description,
        }));

        setHotels(formatted);
      } catch (error) {
        console.error("❌ Error loading hotels:", error);
        setHotels([]); // Set to empty array on error
      } finally {
        setLoading(false);
      }
    }

    loadHotels();
  }, []); // Runs once on mount

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-700 dark:text-gray-300">
        Loading hotels...
      </div>
    );
  }

  // ✅ Don't render the section if there are no hotels to show
  if (hotels.length === 0) {
     return null;
  }

  return (
    <section className="py-16 px-6 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">
          🏨 Featured Hotels
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Handpicked hotels for your next getaway.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {hotels.map((hotel) => (
          <HotelCard key={hotel.id} hotel={hotel} />
        ))}
      </div>
    </section>
  );
}