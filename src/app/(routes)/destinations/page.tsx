"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

interface Destination {
  id: string | number;
  name: string;
  image?: string;
  description?: string;
  rating?: number | "N/A";
  location?: string;
}

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("India");
  const [inputValue, setInputValue] = useState("India");

  // Debounce input
  useEffect(() => {
    const t = setTimeout(() => setQuery(inputValue.trim() || "India"), 600);
    return () => clearTimeout(t);
  }, [inputValue]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/destination?query=${query}`);
        if (!res.ok) throw new Error("Failed to fetch destinations");
        const data = await res.json();
        setDestinations(Array.isArray(data) ? data.filter((d) => d && d.name) : []);
      } catch (err: any) {
        setError(err.message || "Could not load destinations");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [query]);

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#0B1220] to-[#121A2B] text-[#F9F6E8] overflow-hidden">
      {/* 🧭 HERO SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative flex flex-col items-center justify-center text-center py-24 px-6"
      >
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif text-5xl md:text-6xl font-bold mb-6 text-[#F5EEDC] tracking-tight leading-tight">
            Wander. Discover. Remember.
          </h1>
          <p className="text-[#B0B7C3] text-lg mb-10">
            Each destination is a story — glowing softly in golden light and midnight skies.
          </p>

          {/* ✨ Dark Themed Search Bar */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="mx-auto w-full max-w-lg flex items-center rounded-full bg-[#1A2235] border border-[#2E3A56] shadow-[0_0_20px_rgba(0,0,0,0.25)] 
                       focus-within:ring-2 focus-within:ring-[#D4AF37] focus-within:shadow-[0_0_15px_rgba(212,175,55,0.25)] transition-all"
          >
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search destinations — e.g. Kyoto, Goa, Amalfi..."
              className="flex-1 bg-transparent border-none outline-none text-lg text-[#F9F6E8] placeholder-[#8C93A8] px-5 py-3"
            />
            <button
              onClick={() => setQuery(inputValue)}
              className="bg-[#D4AF37] hover:bg-[#C9A233] text-[#0B1220] font-semibold px-6 py-2.5 rounded-full m-1 transition-all shadow-[0_0_10px_rgba(212,175,55,0.25)]"
            >
              Search
            </button>
          </motion.div>
        </div>

        {/* Background Glow */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#141C2B] to-transparent opacity-70" />
      </motion.div>

      {/* 🏞 DESTINATIONS GRID */}
      <div className="max-w-7xl mx-auto px-6 pb-24">
        {loading && (
          <p className="text-center text-[#B0B7C3] text-lg animate-pulse">
            Loading destinations...
          </p>
        )}
        {error && <p className="text-center text-red-400">{error}</p>}

        {!loading && destinations.length > 0 && (
          <motion.div
            layout
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-12 mt-10"
          >
            {destinations.map((dest, i) => (
              <motion.div
                key={dest.id || i}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 120, damping: 12 }}
                className="relative rounded-xl overflow-hidden bg-[#1A2235] border border-[#2A3349] 
                           shadow-[0_8px_25px_rgba(0,0,0,0.3)] hover:shadow-[0_10px_40px_rgba(212,175,55,0.15)] 
                           transition-all hover:ring-1 hover:ring-[#D4AF37]/50"
              >
                <Link href={`/destinations/${encodeURIComponent(dest.name)}`}>
                  <div className="relative overflow-hidden">
                    <motion.img
                      src={
                        dest.image ||
                        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={dest.name}
                      className="w-full aspect-[4/3] object-cover transform transition-transform duration-700 hover:scale-110 brightness-[0.85]"
                    />

                    {/* Gold tag */}
                    <div className="absolute top-3 right-3 bg-[#D4AF37] text-[#0B1220] text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                      ✦ Featured
                    </div>
                  </div>

                  <div className="p-6">
                    <h2 className="font-serif text-2xl font-semibold mb-2 leading-tight text-[#F9F6E8]">
                      {dest.name}
                    </h2>
                    {dest.description && (
                      <p className="text-sm text-[#B0B7C3] clamp-3 mb-3 leading-relaxed">
                        {dest.description}
                      </p>
                    )}
                    {dest.location && (
                      <p className="text-xs text-[#8C93A8]">📍 {dest.location}</p>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}

        {!loading && !error && destinations.length === 0 && (
          <p className="text-center text-[#A0A6B8] mt-10">
            No destinations found for “{query}”.
          </p>
        )}
      </div>
    </section>
  );
}
