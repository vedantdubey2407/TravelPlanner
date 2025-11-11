"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface Item {
  name: string;
  info: string;
  image: string | null;
  author?: string;
  author_url?: string;
  download_location?: string;
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  rating: number | "N/A";
  photo: string | null;
}

interface DestinationDetails {
  id: string;
  name: string;
  image: string | null;
  hero_meta: {
    author: string | null;
    author_url: string | null;
    download_location?: string | null;
  } | null;
  spots: Item[];
  culture: Item[];
  food: Item[];
  festivals: Item[];
  location: string;
  hotels: Hotel[];
}

export default function DestinationDetails() {
  const router = useRouter();
  const { destinationId } = useParams();
  const destinationName = decodeURIComponent(
    Array.isArray(destinationId) ? destinationId[0] : destinationId || ""
  );

  const [destination, setDestination] = useState<DestinationDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!destinationName) return;

    async function load() {
      try {
        setLoading(true);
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

  if (loading) return <div className="text-center py-16">Loading...</div>;
  if (!destination) return <div className="text-center py-16">Not Found</div>;

  const heroImage = destination.image ?? "https://placehold.co/1600x900?text=Destination";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="relative w-full h-[50vh] rounded-b-3xl overflow-hidden">
        <img
          src={heroImage}
          className="w-full h-full object-cover brightness-75"
          alt={destination.name}
          onError={(e) => (e.currentTarget.src = "https://placehold.co/1600x900?text=Destination")}
        />

        <div className="absolute inset-0 flex justify-center items-center text-white text-center px-4 backdrop-blur-sm bg-black/20">
          <h1 className="text-5xl font-bold drop-shadow-lg">{destination.name}</h1>
        </div>

        {destination.hero_meta?.author && (
          <div className="absolute bottom-0 right-0 bg-black/50 px-3 py-1 text-xs text-white rounded-tl-md">
            Photo by{" "}
            <a href={destination.hero_meta.author_url ?? "#"} target="_blank" className="underline">
              {destination.hero_meta.author}
            </a>{" "}
            on <a href="https://unsplash.com" className="underline">Unsplash</a>
          </div>
        )}
      </div>

      {/* ✅ Updated Title (No numbers) */}
      <Section 
        title={`Places to Visit in ${destination.name}`} 
        items={destination.spots} 
      />
      <Section title="Culture & Traditions" items={destination.culture} />
      <Section title="Local Foods & Cuisine" items={destination.food} />
      <Section title="Festivals & Local Life" items={destination.festivals} />

      {/* Hotels */}
      <section className="max-w-6xl mx-auto pt-4 pb-20 px-6">
        <h2 className="text-3xl font-semibold text-center mb-8">
          Top Hotels in {destination.name}
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {destination.hotels?.length ? (
            destination.hotels.map((hotel) => (
              <motion.div
                key={hotel.id}
                whileHover={{ scale: 1.03 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-700"
              >
                <img
                  src={hotel.photo ?? "https://placehold.co/800x600"}
                  alt={hotel.name}
                  className="w-full h-56 object-cover"
                  onError={(e) => (e.currentTarget.src = "https://placehold.co/800x600")}
                />
                <div className="p-5">
                  <h3 className="text-xl font-semibold">{hotel.name}</h3>
                  <p className="text-sm opacity-75">{hotel.address}</p>
                  <p className="text-sm text-yellow-500 pt-1">⭐ {hotel.rating}</p>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-full">No hotel data available.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Section({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="max-w-6xl mx-auto py-16 px-6">
      <h2 className="text-3xl font-semibold text-center mb-10">{title}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
        {items.map((item, index) => (
          <Card key={index} item={item} />
        ))}
      </div>
    </section>
  );
}

function Card({ item }: { item: Item }) {
  return (
    <motion.div whileHover={{ y: -6 }} className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
      <img
        src={item.image ?? "https://placehold.co/1200x800"}
        className="w-full h-64 object-cover"
        onError={(e) => (e.currentTarget.src = "https://placehold.co/1200x800")}
      />

      <div className="p-6 flex flex-col gap-3">
        <h3 className="text-xl font-semibold">{item.name}</h3>
        <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{item.info}</p>

        {item.author && (
          <p className="text-xs text-gray-500">
            Photo by <a href={item.author_url} target="_blank" className="underline">{item.author}</a> on Unsplash
          </p>
        )}
      </div>
    </motion.div>
  );
}
