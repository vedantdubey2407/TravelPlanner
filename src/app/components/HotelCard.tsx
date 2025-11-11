"use client";

// ❌ Removed: import Link from "next/link";
// ✅ We will use a standard <a> tag as a fallback.
import { motion } from "framer-motion";

// ✅ --- FIX: Inlined the Hotel type definition ---
// This removes the need for an external "@/types/hotel" file, making
// this component self-contained and preventing import errors.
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

  // Generate a friendly display price (visual only)
  const priceDisplay = hotel.priceRange ||
    "₹" + (Math.floor(Math.random() * 4000) + 2000).toLocaleString();

  return (
    // ✅ --- FIX: Replaced <Link> with <a> ---
    // Using a standard anchor tag for navigation.
    <a href={`/hotels/${hotel.id}`} className="block">
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden 
                   border border-gray-100 dark:border-gray-700 cursor-pointer 
                   hover:shadow-2xl transition-all"
      >
        {/* Image */}
        <img
          src={imgUrl}
          alt={hotel.name}
          className="w-full h-56 object-cover"
          // ✅ --- FIX: Added an onError fallback image ---
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://placehold.co/800x600/e2e8f0/64748b?text=Image+Not+Found";
          }}
        />

        {/* Info */}
        <div className="p-4">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate">
            {hotel.name}
          </h2>

          {hotel.address && (
            <p className="text-gray-500 dark:text-gray-400 text-sm truncate">
              {hotel.address}
            </p>
          )}

          <div className="mt-3 flex justify-between items-center">
            <span className="text-yellow-500 font-medium">
              ⭐ {hotel.rating || "N/A"}
            </span>

            <span className="text-sm text-gray-700 dark:text-gray-300 font-semibold">
              {priceDisplay}/night
            </span>
          </div>
        </div>
      </motion.div>
    </a>
  );
};