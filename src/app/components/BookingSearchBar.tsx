"use client";

import { useState } from "react";

// Define the component's props:
// It needs a function from its parent to tell it what to do on search.
interface BookingSearchBarProps {
  onSearch: (origin: string, destination: string) => void;
  searchButtonText: string;
}

export function BookingSearchBar({
  onSearch,
  searchButtonText,
}: BookingSearchBarProps) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination) return;
    onSearch(origin, destination);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg"
    >
      <div className="flex flex-col md:flex-row gap-4">
        <input
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          placeholder="From (e.g., Delhi)"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500"
        />
        <input
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="To (e.g., Mumbai)"
          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition"
        >
          {searchButtonText}
        </button>
      </div>
    </form>
  );
}