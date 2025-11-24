"use client";

import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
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
  const [inputValue, setInputValue] = useState("Bangalore");
  const [location, setLocation] = useState("Bangalore");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ------------------- 🔁 Debounce user input ------------------- */
  useEffect(() => {
    const timerId = setTimeout(() => {
      if (inputValue.trim()) setLocation(inputValue);
    }, 600);
    return () => clearTimeout(timerId);
  }, [inputValue]);

  /* ------------------- 🌍 Fetch hotels on location change ------------------- */
  useEffect(() => {
    if (!location) {
      setHotels([]);
      return;
    }

    async function loadHotels() {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/hotels?location=${location}`);
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          throw new Error(err?.details || res.statusText || "Failed to fetch hotels");
        }

        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("Invalid data format from API");

        const formatted = data.map((h: any) => ({
          id: String(h.id),
          name: h.name,
          address: h.address || "Unknown location",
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
  }, [location]);

  /* ------------------- 🎞️ Framer Motion Variants ------------------- */
  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.15 },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 25 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  /* ------------------- 🎨 UI ------------------- */
  return (
    <section className="min-h-screen bg-[var(--background)] text-[var(--foreground)] overflow-hidden">
      {/* ✅ HERO SECTION */}
      <motion.div
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        className="relative h-[350px] md:h-[420px] flex flex-col justify-center items-center text-center overflow-hidden mb-16"
      >
        {/* Background image + overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1501117716987-c8e1ecb210f7?auto=format&fit=crop&w=1920&q=80')",
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70"></div>

        <div className="relative z-10 max-w-3xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-lg">
            Explore the Best Hotels in{" "}
            <span className="text-[var(--accent)]">{location}</span>
          </h1>
          <p className="text-lg text-gray-200 mb-8">
            Handpicked stays, verified comfort — plan your next trip with confidence.
          </p>

          {/* ✅ Search Bar */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="search-bar mx-auto w-full md:w-3/4"
          >
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search for a city or destination..."
              aria-label="Search hotels by city"
              className="flex-1 bg-transparent border-none outline-none text-lg text-gray-900 dark:text-gray-100 placeholder-gray-500"
            />
            <button
              onClick={() => setLocation(inputValue)}
              className="btn-gold text-sm md:text-base"
            >
              Search
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* ✅ CONTENT SECTION */}
      <div className="max-w-6xl mx-auto px-6 pb-24">
        {loading && (
          <p className="text-center text-gray-600 dark:text-gray-300 animate-pulse text-lg">
            Loading stays in {location}...
          </p>
        )}

        {error && (
          <p className="text-center text-red-500 dark:text-red-400 text-lg">
            Error: {error}
          </p>
        )}

        {!loading && !error && hotels.length > 0 && (
          <>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl font-bold text-center mb-10 text-[var(--primary)]"
            >
              Top Picks in <span className="text-[var(--accent)]">{location}</span>
            </motion.h2>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {hotels.map((h) => (
                <motion.div key={h.id} variants={item}>
                  <HotelCard hotel={h} />
                </motion.div>
              ))}
            </motion.div>

            {/* View All CTA */}
            <div className="mt-16 text-center">
              <a
                href="/hotels"
                className="btn-gold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                Explore More Hotels →
              </a>
            </div>
          </>
        )}

        {!loading && !error && hotels.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-400 mt-8">
            {location
              ? `No hotels found for ${location}.`
              : "Enter a location to start exploring."}
          </p>
        )}
      </div>
    </section>
  );
}
