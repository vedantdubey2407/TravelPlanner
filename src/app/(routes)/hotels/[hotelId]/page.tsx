"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

// Define the Hotel type structure we expect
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
  const { hotelId } = useParams();
  const router = useRouter();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ensure hotelId is a string if it's an array
    const id = Array.isArray(hotelId) ? hotelId[0] : hotelId;

    if (!id) {
      console.warn("⚠️ hotelId not found in params");
      setLoading(false);
      return;
    }

    async function loadHotelDetails() {
      console.log(`🚀 useEffect triggered — fetching hotel ${id}...`);

      try {
        // ✅ --- FIX: Call the NEW, specific API endpoint ---
        // This is the correct, efficient way to get one hotel's details.
        const apiUrl = `/api/hotels/${id}`;
        console.log("🌍 Fetching:", apiUrl);

        const res = await fetch(apiUrl, { cache: "no-store" });
        console.log("📡 Response status:", res.status);

        if (!res.ok) {
          const err = await res.json().catch(() => null);
          console.error("❌ API request failed:", res.statusText, err?.details);
          router.push("/404"); // Redirect to not found
          return;
        }

        // ✅ The API now returns the *exact* hotel we want. No .find() needed.
        const foundHotel = await res.json();

        if (foundHotel && foundHotel.id) {
          console.log("✅ Matched hotel:", foundHotel);
          setHotel(foundHotel);
        } else {
          console.warn("⚠️ API returned no hotel, redirecting to /404");
          router.push("/404");
        }
      } catch (error) {
        console.error("🔥 Error loading hotel:", error);
        router.push("/404");
      } finally {
        console.log("✅ Finished loading");
        setLoading(false);
      }
    }

    loadHotelDetails();
  }, [hotelId, router]); // Dependencies

  if (loading)
    return <div className="text-center py-20 text-gray-500">Loading...</div>;

  if (!hotel)
    return (
      <div className="text-center py-20 text-gray-500">
        Hotel not found.
      </div>
    );

  // Render the full hotel details
  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <img
        src={hotel.photo || "https://placehold.co/1200x600/e2e8f0/64748b?text=Hotel+Image"}
        alt={hotel.name}
        className="w-full h-80 lg:h-96 object-cover rounded-xl shadow-md mb-6"
        onError={(e) => {
          (e.target as HTMLImageElement).src = "https://placehold.co/1200x600/e2e8f0/64748b?text=Hotel+Image";
        }}
      />

      <h1 className="text-3xl font-bold mb-2">{hotel.name}</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-4">{hotel.address}</p>

      <div className="flex justify-between items-center mb-6">
        <span className="text-blue-600 dark:text-blue-400 font-medium">
          ⭐ {hotel.rating || "N/A"}
        </span>
        {hotel.phone && (
           <span className="text-gray-700 dark:text-gray-300">{hotel.phone}</span>
        )}
      </div>

       {hotel.website && (
         <a 
           href={hotel.website} 
           target="_blank" 
           rel="noopener noreferrer"
           className="text-blue-500 hover:underline mb-6 block"
         >
           Visit Website
         </a>
       )}

      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
        {hotel.description || `Experience comfort at ${hotel.name}.`}
      </p>
    </div>
  );
}