"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SearchBar } from "./components/SearchBar";
import HotelList from "./components/HotelList";
import AIRecommendation from "./components/AIRecommendation";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">

      {/* 🌍 HERO SECTION */}
      <section className="relative h-[65vh] flex items-center justify-center text-center px-6">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=60"
          className="absolute inset-0 w-full h-full object-cover brightness-50"
          alt="Travel Hero"
        />
        <div className="relative z-10 max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl sm:text-6xl font-extrabold text-white drop-shadow-lg"
          >
            Discover Your Next Adventure
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-gray-200 mt-4 mb-8 text-lg"
          >
            Personalized travel plans, hotel recommendations, and guided AI experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex justify-center"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* 🏨 FEATURED HOTELS */}
      <HotelList />

      {/* 🤖 AI TRAVEL RECOMMENDATION */}
      <AIRecommendation />

      {/* CTA */}
      <section className="text-center py-20 px-6 bg-white dark:bg-gray-800 border-t border-gray-300 dark:border-gray-700 mt-20">
        <h2 className="text-4xl font-bold mb-4">Plan Smarter, Travel Better ✨</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-xl mx-auto">
          Let AI help you craft the perfect travel itinerary tailored just for you.
        </p>
        <Link
          href="/planner"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition"
        >
          Start Planning → 
        </Link>
      </section>
    </div>
  );
}
