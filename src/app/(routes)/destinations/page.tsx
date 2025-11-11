"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface Destination {
  id: string | number;
  name: string;
  image?: string;
  description?: string; // ✅ now used from Wikipedia summary
  rating?: number | "N/A";
  location?: string;
}

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("India");
  const [inputValue, setInputValue] = useState("India");

  // ✅ Debounced input
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(inputValue.trim() || "India");
    }, 500);
    return () => clearTimeout(t);
  }, [inputValue]);

  // ✅ Fetch destinations
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/destination?query=${query}`);
        if (!res.ok) throw new Error("Failed to fetch destinations");
        const data = await res.json();

        const valid = Array.isArray(data) ? data.filter((d) => d && d.name) : [];
        setDestinations(valid);
      } catch (err: any) {
        setError(err.message || "Could not load destinations");
        setDestinations([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [query]);

  return (
    <section className="min-h-screen py-16 px-6 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-6xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-3">
          Explore Destinations
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Explore popular travel spots — beaches, mountains, cities & more.
        </p>

        {/* ✅ Search Input */}
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="border p-3 rounded-lg mb-6 w-full max-w-md text-black dark:text-white bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Search for a destination... (e.g., Goa, Manali)"
        />
      </div>

      {/* ✅ Loading / Error / Empty */}
      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : error ? (
        <p className="text-center text-red-500">{error}</p>
      ) : destinations.length === 0 ? (
        <p className="text-center text-gray-500">
          No destinations found for "{query}".
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {destinations.map((dest, index) => (
            <motion.div
              key={dest.id || index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 transition-all"
            >
              <Link href={`/destinations/${encodeURIComponent(dest.name)}`}>
                <img
                  src={
                    dest.image ||
                    "https://placehold.co/800x600/e2e8f0/64748b?text=Destination"
                  }
                  alt={dest.name}
                  className="w-full h-56 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://placehold.co/800x600/e2e8f0/64748b?text=Destination";
                  }}
                />

                <div className="p-5 text-left">
                  <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                    {dest.name}
                  </h2>

                  {/* ✅ Show Wikipedia Summary */}
                  {dest.description && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 line-clamp-2">
                      {dest.description}
                    </p>
                  )}

                  {dest.location && (
                    <p className="text-gray-500 dark:text-gray-400 text-xs mt-2">
                      📍 {dest.location}
                    </p>
                  )}

                  {dest.rating && (
                    <p className="text-sm mt-2 text-yellow-500">⭐ {dest.rating}</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
