"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface Hotel {
  id: string;
  name: string;
  address: string;
  rating: number | "N/A";
  photo: string | null;
}

interface Destination {
  id: string;
  name: string;
  image: string | null;
  hero_meta?: { author?: string | null; author_url?: string | null };
  hotels: Hotel[];
}

export default function DestinationGallery() {
  const params = useParams();
  const router = useRouter();

  const destinationName = Array.isArray(params.name)
    ? decodeURIComponent(params.name[0])
    : decodeURIComponent(params.name || "");

  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/destination/${destinationName}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setDestination(data);
      } catch {
        router.push("/destinations");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [destinationName, router]);

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen text-[color:var(--navy)]">
        Loading destination...
      </div>
    );

  if (!destination)
    return (
      <div className="flex items-center justify-center min-h-screen text-[color:var(--navy)]">
        Destination not found.
      </div>
    );

  return (
    <div className="min-h-screen bg-[color:var(--cream)] text-[color:var(--navy)]">
      {/* 🏞 HERO SECTION */}
      <div className="relative h-[60vh] overflow-hidden">
        <img
          src={
            destination.image ??
            "https://images.unsplash.com/photo-1551887373-6e7248c1a7c7?auto=format&fit=crop&w=1920&q=80"
          }
          alt={destination.name}
          className="w-full h-full object-cover"
        />

        {/* Subtle gradient overlay for clarity */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70"></div>

        {/* Frosted Text Container */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white z-10 px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-5xl md:text-6xl font-serif font-semibold tracking-wide drop-shadow-lg"
          >
            {destination.name}
          </motion.h1>
          <p className="mt-3 text-lg text-gray-200 max-w-2xl">
            Discover refined stays, elegant interiors, and boutique comfort.
          </p>
        </div>

        {/* Elegant curved wave divider (SVG) */}
        <div className="absolute bottom-0 w-full overflow-hidden leading-none rotate-180">
          <svg
            className="relative block w-full h-[80px]"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
          >
            <path
              d="M321.39,56.44c58.39,18.52,122.21,35.93,184,32,61.26-3.88,117.47-30.91,178.4-40.52,95.25-15.05,197.89,12.8,292.81,35.13C1073.59,113.31,1140,119.74,1200,120V0H0V27.35C79.44,49,193,37.91,321.39,56.44Z"
              fill="var(--cream)"
            ></path>
          </svg>
        </div>
      </div>

      {/* 🏨 HOTEL LISTING SECTION */}
      <section className="max-w-6xl mx-auto py-20 px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-serif tracking-wider mb-4">
            Boutique Stays & Luxury Hotels
          </h2>
          <div className="w-32 border-b border-[color:var(--gold)] mx-auto"></div>
        </div>

        {/* GRID */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {destination.hotels.map((hotel) => (
            <motion.div
              key={hotel.id}
              whileHover={{
                y: -6,
                boxShadow: "0 15px 30px rgba(0,0,0,0.12)",
              }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="bg-white rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.05)] overflow-hidden border border-gray-100 transition-all hover:shadow-[0_12px_25px_rgba(0,0,0,0.12)]"
            >
              {/* IMAGE + BADGE */}
              <div className="relative">
                <img
                  src={
                    hotel.photo ??
                    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80"
                  }
                  alt={hotel.name}
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute top-3 right-3 bg-[color:var(--gold)] text-[color:var(--navy)] px-3 py-1 rounded-full text-xs font-semibold shadow">
                  ⭐ {hotel.rating}
                </div>
              </div>

              {/* CONTENT */}
              <div className="p-6 flex flex-col justify-between min-h-[180px]">
                <div>
                  <h3 className="text-lg font-serif font-semibold mb-2 text-[color:var(--navy)]">
                    {hotel.name}
                  </h3>
                  <p className="text-sm text-[color:rgba(21,42,74,0.75)] mb-3">
                    {hotel.address}
                  </p>
                </div>

                {/* CTA BUTTON */}
                <div className="mt-auto pt-2">
                  <motion.a
                    href={`/hotels/${hotel.id}?city=${encodeURIComponent(
                      destination.name
                    )}`}
                    whileHover={{ scale: 1.03 }}
                    className="inline-block bg-[color:var(--navy)] text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-[color:var(--gold)] hover:text-[color:var(--navy)] transition-colors duration-200"
                  >
                    View Details →
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
