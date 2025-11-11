"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
// ❌ 'ReactMarkdown' is removed as the API doesn't provide a 'description'
// import ReactMarkdown from "react-markdown";

interface Hotel {
  id: string;
  name: string;
  address: string;
  rating: number | "N/A";
  photo: string | null;
}

// ✅ FIX: This interface must match the API response
interface DestinationDetails {
  id: string;
  name: string;
  image: string | null; // This is the hero image URL
  hero_meta: { // This is for hero image attribution
    author: string | null;
    author_url: string | null;
  } | null;
  location: string;
  hotels: Hotel[];
  // The API also returns 'spots', 'culture', etc.,
  // but this component isn't designed to show them.
}

export default function DestinationGallery() {
  const params = useParams();
  const router = useRouter();

  // This param key 'name' must match your folder structure
  // e.g., /app/gallery/[name]/page.tsx
  const raw = Array.isArray(params.name) ? params.name[0] : params.name;
  const destinationName = raw ? decodeURIComponent(raw) : null;

  const [destination, setDestination] = useState<DestinationDetails | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!destinationName) return;

    async function loadData() {
      try {
        setLoading(true);
        // This API call is correct
        const res = await fetch(`/api/destination/${destinationName}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setDestination(data);
      } catch {
        // Redirect to a generic page if it fails
        router.push("/destinations"); 
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [destinationName, router]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-500 dark:text-gray-400">
        Loading destination details...
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-500 dark:text-gray-400">
        Destination not found.
      </div>
    );
  }

  const heroImage =
    destination.image ||
    "https://placehold.co/1600x900/e2e8f0/64748b?text=Destination";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="relative w-full h-[60vh]">
        <img
          src={heroImage}
          alt={destination.name}
          className="object-cover w-full h-full brightness-75"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
          <h1 className="text-4xl md:text-5xl font-bold">{destination.name}</h1>

          {/* ❌ ERROR: 'destination.description' does not exist in the API response.
              This whole section is removed. If you want a description,
              you must call the '/api/trip' or '/api/gemini' route.
          */}
        </div>
        
        {/* ✅ FIX: Added hero image attribution */}
        {destination.hero_meta?.author && (
            <div className="absolute bottom-0 right-0 bg-black/50 px-3 py-1 text-xs text-white rounded-tl-md">
              Photo by{" "}
              <a 
                href={destination.hero_meta.author_url ?? '#'} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="underline"
              >
                {destination.hero_meta.author}
              </a>
            </div>
          )}
      </div>

      <section className="max-w-6xl mx-auto py-16 px-6">
        <h2 className="text-3xl font-semibold mb-8 text-center">
          Top Hotels in {destination.name}
        </h2>

        {/* This part was correct and will work */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {destination.hotels.map((hotel) => (
            <motion.div
              key={hotel.id}
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-shadow"
            >
              <img
                src={hotel.photo || "https://placehold.co/800x600?text=Hotel"}
                alt={hotel.name}
                className="w-full h-56 object-cover"
              />
              <div className="p-5">
                <h3 className="text-xl font-semibold">{hotel.name}</h3>
                <p className="text-sm opacity-75">{hotel.address}</p>
                <p className="text-sm text-yellow-500 pt-1">⭐ {hotel.rating}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}