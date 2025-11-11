"use client";

import { useState } from "react";
import { Plane, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface DayPlan {
  day: number;
  title: string;
  details: string;
  image?: {
    url: string | null;
    author: string | null;
    author_url: string | null;
  } | null;
}

export default function TripPlanner() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("");
  const [plan, setPlan] = useState<DayPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePlanTrip = async () => {
    if (!destination || !days) {
      setError("Please enter both destination and number of days.");
      return;
    }

    setError("");
    setLoading(true);
    setPlan([]);

    try {
      const res = await fetch("/api/trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, days: Number(days) }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Failed to generate a trip plan.");
        return;
      }

      setPlan(data.itinerary || []);
    } catch (err) {
      console.error("Trip generation error:", err);
      setError("Failed to fetch trip plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-gray-50 dark:bg-gray-900 py-16 px-6 text-center">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6 flex items-center justify-center gap-2">
          <Plane className="text-blue-600" /> Plan Your Next Trip
        </h2>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
          <input
            type="text"
            placeholder="Enter destination (e.g., Goa)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white flex-1 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="number"
            placeholder="No. of days"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-white w-32 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <button
            onClick={handlePlanTrip}
            disabled={loading}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin h-5 w-5" /> Planning...
              </>
            ) : (
              "Plan Trip"
            )}
          </button>
        </div>

        {error && (
          <p className="text-red-500 dark:text-red-400 text-sm mb-4">
            {error}
          </p>
        )}

        {plan.length > 0 && (
          <div className="mt-10 space-y-8 text-left">
            {plan.map((day) => (
              <div
                key={day.day}
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700"
              >
                {day.image?.url && (
                  <img
                    src={day.image.url}
                    alt={day.title}
                    className="w-full h-56 object-cover rounded-xl mb-4"
                  />
                )}

                <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  Day {day.day}: {day.title}
                </h3>

                <div className="prose dark:prose-invert max-w-none">
                  <ReactMarkdown>{day.details}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
