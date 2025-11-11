"use client";

import { motion } from "framer-motion";
import Link from "next/link";

interface Package {
  id: number;
  name: string;
  duration: string;
  price: string;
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
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden
                   border border-gray-100 dark:border-gray-700 cursor-pointer
                   hover:shadow-2xl transition-all duration-300"
      >
        <div className="relative">
          <img
            src={pkg.image}
            alt={pkg.name}
            loading="lazy"
            className="w-full h-56 object-cover transition-transform duration-300 hover:scale-110"
          />
          {/* ✅ Updated gradient class */}
          <div className="absolute bottom-0 left-0 w-full bg-linear-to-t from-black/70 to-transparent p-4">
            <h2 className="text-lg font-semibold text-white">{pkg.name}</h2>
            {pkg.location && (
              <p className="text-gray-200 text-sm">{pkg.location}</p>
            )}
          </div>
        </div>

        <div className="p-4">
          {pkg.description && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
              {pkg.description}
            </p>
          )}

          <div className="mt-3 flex justify-between items-center">
            <span className="text-blue-600 dark:text-blue-400 font-medium">
              ⭐ {pkg.rating?.toFixed(1) || "4.5"}
            </span>
            <span className="text-sm text-gray-700 dark:text-gray-300 font-semibold">
              {pkg.duration} • {pkg.price}
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};
