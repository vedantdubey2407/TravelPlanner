"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
// ✅ 1. Import the map components
import {
  APIProvider,
  Map,
  Marker,
  InfoWindow,
} from "@vis.gl/react-google-maps";

// ✅ 2. Update the Place interface
interface Place {
  id?: string | number;
  name: string;
  address?: string;
  rating: number | "N/A";
  photo: string | null;
  author?: string | null;
  author_url?: string | null;
  opening_hours?: {
    open_now: boolean;
    weekday_text: string[];
  };
  website?: string | null;
  formatted_phone_number?: string | null;
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  } | null;

  // ✅ ADDED THIS FIELD
  price_level?: number | null;
}

interface ItineraryDay {
  day: number;
  title: string;
  places: (Place & { description: string })[];
}

// ✅ 3. UPDATE THIS COMPONENT
function PlaceInfo({ place }: { place: Place }) {
  const todayIndex = (new Date().getDay() + 6) % 7;
  const hoursToday = place.opening_hours?.weekday_text?.[todayIndex];

  // Convert price level number (1-4) to dollar signs
  const price = place.price_level ? "$".repeat(place.price_level) : null;

  return (
    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2 text-sm">
      {place.opening_hours && hoursToday && (
        <div className="flex gap-2">
          <span className="opacity-70 w-20 shrink-0">Hours:</span>
          <span
            className={
              place.opening_hours.open_now
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }
          >
            {place.opening_hours.open_now ? "Open Now" : "Closed"}
          </span>
          <span className="opacity-70 hidden sm:inline">({hoursToday})</span>
        </div>
      )}
      {place.website && (
        <div className="flex gap-2">
          <span className="opacity-70 w-20 shrink-0">Web:</span>
          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline truncate"
          >
            {place.website.replace(/^(https?:\/\/)?(www\.)?/, "")}
          </a>
        </div>
      )}
      {place.formatted_phone_number && (
        <div className="flex gap-2">
          <span className="opacity-70 w-20 shrink-0">Phone:</span>
          <a
            href={`tel:${place.formatted_phone_number}`}
            className="text-blue-500 hover:underline"
          >
            {place.formatted_phone_number}
          </a>
        </div>
      )}
      {/* ✅ ADDED THIS PRICE LEVEL BLOCK */}
      {price && (
        <div className="flex gap-2">
          <span className="opacity-70 w-20 shrink-0">Price:</span>
          <span className="text-gray-900 dark:text-gray-100">{price}</span>
        </div>
      )}
    </div>
  );
}

// (DayMap component is the same)
function DayMap({ places }: { places: Place[] }) {
  const mapCenter = places.find((p) => p.geometry?.location)?.geometry?.location;
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);

  if (!mapCenter) {
    return null;
  }

  return (
    <div className="h-96 w-full rounded-2xl overflow-hidden mb-8 shadow-lg">
      <Map
        defaultCenter={mapCenter}
        defaultZoom={12}
        gestureHandling={"greedy"}
        disableDefaultUI={true}
        mapId="my-travel-map"
      >
        {places.map((place) =>
          place.geometry?.location ? (
            <Marker
              key={place.id}
              position={place.geometry.location}
              onClick={() => setSelectedPlaceId(place.id as string)}
            />
          ) : null
        )}

        {selectedPlaceId && (
          <InfoWindow
            position={
              places.find((p) => p.id === selectedPlaceId)?.geometry?.location
            }
            onCloseClick={() => setSelectedPlaceId(null)}
          >
            <p className="text-gray-900 font-semibold">
              {places.find((p) => p.id === selectedPlaceId)?.name}
            </p>
          </InfoWindow>
        )}
      </Map>
    </div>
  );
}

export default function PlannerPage() {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("3");
  const [plan, setPlan] = useState<ItineraryDay[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [restaurants, setRestaurants] = useState<Place[]>([]);
  const [hotels, setHotels] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY!;

  const handlePlan = async () => {
    if (!destination.trim()) return;
    setLoading(true);
    setPlan([]);
    setPlaces([]);
    setRestaurants([]);
    setHotels([]);
    setError(null);

    try {
      const res = await fetch("/api/trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, days: Number(days) }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPlan(data.itinerary || []);
      setPlaces(data.places || []);
      setRestaurants(data.restaurants || []);
      setHotels(data.hotels || []);
    } catch (err: any) {
      setError(err.message || "Unable to generate plan. Try again.");
    }
    setLoading(false);
  };

  return (
    <APIProvider apiKey={MAPS_API_KEY}>
      <section className="min-h-screen py-16 px-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4">AI Travel Planner</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Enter a destination and number of days — your custom trip plan will
            be generated.
          </p>

          {/* Input Row */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Example: Rajasthan"
              className="w-full sm:w-2/3 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
            <input
              value={days}
              onChange={(e) => setDays(e.target.value)}
              type="number"
              min="1"
              max="20"
              className="w-24 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white text-center focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handlePlan}
              disabled={loading}
              className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition disabled:opacity-60"
            >
              {loading ? "Planning..." : "Generate"}
            </button>
          </div>

          {error && <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>}

          {/* Itinerary Section */}
          <div className="space-y-12 text-left mt-10">
            {plan.map((dayPlan) => (
              <section key={dayPlan.day}>
                <h2 className="text-3xl font-bold text-left text-blue-600 dark:text-blue-400 mb-6 border-b-2 border-blue-500 pb-2">
                  {dayPlan.title}
                </h2>

                <DayMap places={dayPlan.places} />

                <div className="space-y-8">
                  {dayPlan.places.map((place) => (
                    <div
                      key={place.id ?? place.name}
                      className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg overflow-hidden md:flex gap-6 items-start"
                    >
                      <img
                        src={place.photo ?? "https://placehold.co/800x600"}
                        alt={place.name}
                        className="w-full md:w-1/3 h-56 object-cover rounded-xl mb-4 md:mb-0"
                        onError={(e) =>
                          (e.currentTarget.src = "https://placehold.co/800x600")
                        }
                      />
                      <div className="md:w-2/3">
                        <h3 className="text-2xl font-bold mb-2">
                          {place.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-4 text-sm mb-3">
                          {place.rating !== "N/A" && (
                            <p className="text-yellow-500 whitespace-nowrap">
                              ⭐ {place.rating}
                            </p>
                          )}
                          <p className="text-gray-600 dark:text-gray-400">
                            {place.address || ""}
                          </p>
                        </div>
                        <div className="prose dark:prose-invert max-w-none">
                          <ReactMarkdown>{place.description}</ReactMarkdown>
                        </div>
                        {place.author && (
                          <p className="text-xs text-gray-500 pt-3">
                            Photo by{" "}
                            <a
                              href={place.author_url ?? "#"}
                              target="_blank"
                              className="underline"
                            >
                              {place.author}
                            </a>
                          </p>
                        )}
                        <PlaceInfo place={place} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* "Top Places" Section */}
          {places.length > 0 && !loading && (
            <div className="mt-14">
              <h3 className="text-3xl font-semibold text-center mb-8">
                All Top Places in {destination}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {places.map((p, idx) => (
                  <div
                    key={p.id ?? `place-${idx}`}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col"
                  >
                    <img
                      src={p.photo ?? "https://placehold.co/800x600"}
                      alt={p.name}
                      className="w-full h-48 object-cover"
                      onError={(e) =>
                        (e.currentTarget.src = "https://placehold.co/800x600")
                      }
                    />
                    <div className="p-5 flex flex-col grow">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <p className="text-sm opacity-75">
                        {p.address || "Address not available"}
                      </p>
                      <p className="text-sm text-yellow-500 pt-1">
                        ⭐ {p.rating}
                      </p>
                      {p.author && (
                        <p className="text-xs text-gray-500 pt-2">
                          Photo by{" "}
                          <a
                            href={p.author_url ?? "#"}
                            target="_blank"
                            className="underline"
                          >
                            {p.author}
                          </a>
                        </p>
                      )}
                      <div className="grow" />
                      <PlaceInfo place={p} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* "Top Restaurants" Section */}
          {restaurants.length > 0 && !loading && (
            <div className="mt-14">
              <h3 className="text-3xl font-semibold text-center mb-8">
                Top-Rated Restaurants in {destination}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {restaurants.map((p, idx) => (
                  <div
                    key={p.id ?? `place-${idx}`}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col"
                  >
                    <img
                      src={p.photo ?? "https://placehold.co/800x600"}
                      alt={p.name}
                      className="w-full h-48 object-cover"
                      onError={(e) =>
                        // ✅ FIX 1: Corrected 'e.GcurrentTarget' to 'e.currentTarget'
                        (e.currentTarget.src = "https://placehold.co/800x600")
                      }
                    />
                    <div className="p-5 flex flex-col grow">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <p className="text-sm opacity-75">
                        {p.address || "Address not available"}
                      </p>
                      <p className="text-sm text-yellow-500 pt-1">
                        ⭐ {p.rating}
                      </p>
                      {p.author && (
                        <p className="text-xs text-gray-500 pt-2">
                          Photo by{" "}
                          <a
                            href={p.author_url ?? "#"}
                            target="_blank"
                            className="underline"
                          >
                            {p.author}
                          </a>
                        </p>
                      )}
                      <div className="grow" />
                      <PlaceInfo place={p} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* "Top Hotels" Section */}
          {hotels.length > 0 && !loading && (
            <div className="mt-14">
              <h3 className="text-3xl font-semibold text-center mb-8">
                Top-Rated Hotels in {destination}
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {hotels.map((p, idx) => (
                  <div
                    key={p.id ?? `place-${idx}`}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col"
                  >
                    <img
                      src={p.photo ?? "https://placehold.co/800x600"}
                      alt={p.name}
                      className="w-full h-48 object-cover"
                      onError={(e) =>
                        (e.currentTarget.src = "https://placehold.co/800x600")
                      }
                    />
                    <div className="p-5 flex flex-col grow">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <p className="text-sm opacity-75">
                        {p.address || "Address not available"}
                      </p>
                      <p className="text-sm text-yellow-500 pt-1">
                        ⭐ {p.rating}
                      </p>
                      {/* ✅ FIX 2: Corrected typo in closing tag */}
                      {p.author && (
                        <p className="text-xs text-gray-500 pt-2">
                          Photo by{" "}
                          <a
                            href={p.author_url ?? "#"}
                            target="_blank"
                            className="underline"
                          >
                            {p.author}
                          </a>
                        </p>
                      )}
                      <div className="grow" />
                      <PlaceInfo place={p} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </APIProvider>
  );
}