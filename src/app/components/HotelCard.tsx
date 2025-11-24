"use client";

import { motion, type Transition } from "framer-motion";
import { useMemo } from "react";

interface Hotel {
  id: string;
  name: string;
  address?: string;
  photo?: string | null;
  rating?: number | "N/A";
  priceRange?: string;
  description?: string;
}

interface HotelProps {
  hotel: Hotel;
}

export const HotelCard = ({ hotel }: HotelProps) => {
  const imgUrl =
    hotel.photo ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=60";

  // ✅ Stable price display (no flicker)
  const priceDisplay = useMemo(
    () =>
      hotel.priceRange ||
      "₹" + (Math.floor(Math.random() * 4000) + 2000).toLocaleString(),
    [hotel.priceRange]
  );

  const city = encodeURIComponent(hotel.address || "Bangalore");

  const transition: Transition = { type: "spring", stiffness: 200, damping: 22 };

  return (
    <a
      href={`/hotels/${hotel.id}?city=${city}`}
      aria-label={`View details for ${hotel.name}`}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
    >
      <motion.div
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.98 }}
        transition={transition}
        className="relative bg-[var(--card)] text-[var(--card-foreground)] rounded-xl overflow-hidden cursor-pointer card-hover"
      >
        {/* 🖼️ Image */}
        <div className="relative h-56 overflow-hidden">
          <img
            src={imgUrl}
            alt={hotel.name || "Hotel preview"}
            className="w-full h-full object-cover rounded-t-md-only transition-transform duration-500 hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/800x600/e2e8f0/64748b?text=Image+Not+Found";
            }}
          />

          {/* ⭐ Rating Pill */}
          <div className="absolute top-3 left-3 backdrop-blur-md bg-[var(--primary)]/90 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
            ⭐ {hotel.rating || "N/A"}
          </div>

          {/* 💰 Price Badge */}
          <div className="absolute top-3 right-3 backdrop-blur-md bg-[var(--accent)]/95 text-[#1A1A1A] text-xs font-bold px-3 py-1 rounded-full shadow">
            {priceDisplay}
          </div>
        </div>

        {/* 🏨 Card Content */}
        <div className="p-4">
          <h2 className="text-lg font-bold text-[var(--primary)] mb-1 truncate">
            {hotel.name}
          </h2>

          {hotel.address && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 truncate">
              {hotel.address}
            </p>
          )}

          {hotel.description && (
            <p className="text-sm text-gray-700 dark:text-gray-300 clamp-3">
              {hotel.description}
            </p>
          )}

          {/* CTA */}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              className="text-[var(--primary)] font-semibold hover:text-[var(--accent)] transition-colors text-sm"
            >
              View Details →
            </button>
          </div>
        </div>
      </motion.div>
    </a>
  );
};
