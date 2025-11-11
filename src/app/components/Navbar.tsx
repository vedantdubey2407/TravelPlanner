"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration issues
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <div className="container flex justify-between items-center py-4">
        {/* Logo / Brand */}
        <Link
          href="/"
          className="text-2xl font-bold text-blue-600 dark:text-blue-400"
        >
          TravelVista
        </Link>

        {/* Nav Links */}
        <div className="flex gap-6 text-gray-700 dark:text-gray-200">
          {/* ✅ UPDATED THIS LIST */}
          {[
            "destinations",
            "planner",
            "hotels",
            "bookings", // <-- ADDED THIS LINK
            "packages",
            "about",
            "contact",
          ].map((page) => (
            <Link
              key={page}
              href={`/${page}`}
              className="hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
            >
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </Link>
          ))}

          {/* ✅ Theme Toggle Button */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </div>
    </nav>
  );
}