"use client";

// ✅ FIX: Corrected the import path
import { BookingSearchBar } from "@/app/components/BookingSearchBar";

export default function TrainBookingPage() {
  
  // This function builds the redirect URL for trains
  const handleTrainSearch = (origin: string, destination: string) => {
    const encodedOrigin = encodeURIComponent(origin);
    const encodedDest = encodeURIComponent(destination);

    // ✅ UPDATE: This URL redirects to ixigo.com,
    // which can handle city names in its search query.
    const trainSearchUrl = `https://www.ixigo.com/search/result/train?from=${encodedOrigin}&to=${encodedDest}`;

    // Open the URL in a new tab
    window.open(trainSearchUrl, "_blank");
  };

  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        Search for Trains
      </h1>
      <BookingSearchBar
        onSearch={handleTrainSearch}
        searchButtonText="Search Trains"
      />
    </div>
  );
}