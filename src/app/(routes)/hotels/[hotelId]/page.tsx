"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

interface Hotel {
  id: string;
  name: string;
  address?: string;
  photo?: string | null;
  rating?: number | "N/A";
  description?: string;
  phone?: string;
  website?: string;
}

export default function HotelDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const hotelId = params?.hotelId as string;
  const city = searchParams.get("city") || "Bangalore";

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hotelId) {
      setLoading(false);
      return;
    }

    async function loadHotelDetails() {
      try {
        const res = await fetch(`/api/hotels/${hotelId}?city=${city}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          router.push("/404");
          return;
        }

        const foundHotel = await res.json();
        if (!foundHotel || !foundHotel.id) {
          router.push("/404");
          return;
        }

        setHotel(foundHotel);
      } catch (error) {
        router.push("/404");
      } finally {
        setLoading(false);
      }
    }

    loadHotelDetails();
  }, [hotelId, city, router]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-gray-500 text-lg">
        Loading your next stay...
      </div>
    );

  if (!hotel)
    return (
      <div className="flex justify-center items-center h-screen text-gray-500 text-lg">
        Hotel not found.
      </div>
    );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100">
      {/* Hero Section */}
      <div className="relative w-full h-[400px] md:h-[500px]">
        <img
          src={
            hotel.photo ||
            "https://placehold.co/1200x600/e2e8f0/64748b?text=Hotel+Image"
          }
          alt={hotel.name}
          className="w-full h-full object-cover rounded-b-3xl shadow-md transition-transform duration-700 hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://placehold.co/1200x600/e2e8f0/64748b?text=Hotel+Image";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-b-3xl"></div>

        <div className="absolute bottom-10 left-8 md:left-16 text-white">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight drop-shadow-xl">
            {hotel.name}
          </h1>
          <p className="mt-2 text-orange-300 text-lg">{city}</p>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-gray-200 dark:border-gray-700 pb-6">
          <div>
            <p className="text-gray-600 dark:text-gray-400 text-sm uppercase tracking-wide">
              📍 {hotel.address || "Address not available"}
            </p>
            <div className="flex items-center gap-3 mt-3">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 rounded-full font-semibold text-sm">
                ⭐ {hotel.rating || "N/A"}
              </span>
              {hotel.phone && (
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  📞 {hotel.phone}
                </span>
              )}
            </div>
          </div>

          {hotel.website && (
            <a
              href={hotel.website}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 bg-gradient-to-r from-blue-600 to-orange-500 text-white rounded-lg font-semibold shadow-md hover:scale-105 hover:shadow-lg transition-all"
            >
              Visit Website
            </a>
          )}
        </div>

        <p className="text-gray-700 dark:text-gray-200 leading-relaxed text-lg mb-10">
          {hotel.description ||
            `Discover adventure and comfort at ${hotel.name}, your perfect base for exploring ${city}.`}
        </p>

        <div className="text-center">
          <button
            onClick={() => {
              const query = encodeURIComponent(
                `${hotel.name} ${hotel.address || city}`
              );
              const bookingUrl = `https://www.booking.com/searchresults.html?ss=${query}`;
              window.open(bookingUrl, "_blank");
            }}
            className="px-10 py-4 bg-gradient-to-r from-orange-500 to-blue-600 text-white text-lg font-bold rounded-xl shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl"
          >
            Book This Stay →
          </button>
        </div>
      </div>
    </div>
  );
}
