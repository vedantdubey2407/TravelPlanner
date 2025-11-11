"use client";

import { BookingSearchBar } from "@/app/components/BookingSearchBar";

export default function BusBookingPage() {
  
  // This function builds the redirect URL for buses
  const handleBusSearch = (origin: string, destination: string) => {
    const encodedOrigin = encodeURIComponent(origin);
    const encodedDest = encodeURIComponent(destination);

    // This links directly to RedBus. You can change it to any bus site.
    const busSearchUrl = `https://www.redbus.in/search?fromCityName=${encodedOrigin}&toCityName=${encodedDest}`;

    // Open the URL in a new tab
    window.open(busSearchUrl, "_blank");
  };

  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        Search for Buses
      </h1>
      <BookingSearchBar
        onSearch={handleBusSearch}
        searchButtonText="Search Buses"
      />
    </div>
  );
}