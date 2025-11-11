"use client";

import { useState } from "react";
import { BookingSearchBar } from "@/app/components/BookingSearchBar"; // Reusable

// ✅ 1. Define the NEW shape of a flight result
export interface Flight {
  id: string;
  airline: string;
  price: string;
  departureTime: string;
  stops: number;
  bookingLink: string; // The "Book Now" link
}

// ✅ 2. Create the NEW FlightCard component
function FlightCard({ flight }: { flight: Flight }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg flex justify-between items-center">
      <div>
        <h3 className="text-xl font-bold">{flight.airline}</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Departs: {flight.departureTime}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          Stops: {flight.stops === 0 ? "Non-stop" : `${flight.stops} stop(s)`}
        </p>
        <p className="text-lg font-semibold mt-2">{flight.price}</p>
      </div>
      <a
        href={flight.bookingLink}
        target="_blank"
        rel="noopener noreferrer"
        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium"
      >
        Book Now
      </a>
    </div>
  );
}

// ✅ 3. Update the main page
export default function FlightBookingPage() {
  const [results, setResults] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (origin: string, destination: string) => {
    setLoading(true);
    setResults([]);
    setError(null);

    try {
      const res = await fetch(
        `/api/flights?origin=${origin}&destination=${destination}`
      );
      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }
      
      if (data.flights.length === 0) {
        setError("No flights found for this route.");
      }

      setResults(data.flights || []);
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <h1 className="text-4xl font-bold text-center mb-8">
        Search for Flights
      </h1>

      <BookingSearchBar
        onSearch={handleSearch}
        searchButtonText="Search Flights"
      />

      {loading && <p className="text-center mt-8">Finding real flights...</p>}
      {error && <p className="text-center text-red-500 mt-8">{error}</p>}

      <div className="flex flex-col gap-6 mt-8">
        {results.map((flight) => (
          <FlightCard key={flight.id} flight={flight} />
        ))}
      </div>
    </div>
  );
}