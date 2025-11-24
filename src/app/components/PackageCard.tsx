"use client";

import { motion } from "framer-motion";
import Link from "next/link";

interface Package {
  id: number;
  name: string;
  duration: string;
  price: string | number;
  image: string;
  rating?: number;
  location?: string;
  description?: string;
}

interface PackageProps {
  pkg: Package;
}

export const PackageCard = ({ pkg }: PackageProps) => {
  return (
    <Link href={`/packages/${pkg.id}`} prefetch>
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden
                   border border-gray-200 dark:border-gray-700 cursor-pointer
                   hover:shadow-2xl transition-all duration-300"
      >
        {/* Image Section */}
        <div className="relative overflow-hidden">
          <img
            src={pkg.image}
            alt={pkg.name}
            loading="lazy"
            className="w-full h-56 object-cover transition-transform duration-500 hover:scale-110"
          />

          {/* Gradient overlay + Title */}
          <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/80 to-transparent p-4">
            <h2 className="text-lg font-semibold text-white drop-shadow-sm">{pkg.name}</h2>
            {pkg.location && (
              <p className="text-gray-300 text-sm">{pkg.location}</p>
            )}
          </div>
        </div>

        {/* Info Section */}
        <div className="p-4">
          {pkg.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
              {pkg.description}
            </p>
          )}

          <div className="mt-4 flex justify-between items-center">
            <span className="text-blue-600 dark:text-blue-400 font-semibold">
              ⭐ {pkg.rating?.toFixed(1) ?? "4.5"}
            </span>

            <span className="text-sm text-gray-800 dark:text-gray-200 font-semibold">
              {pkg.duration} • {pkg.price}
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};
