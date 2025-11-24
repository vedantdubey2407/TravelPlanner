"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";

interface Item {
  name: string;
  info: string;
  image: string | null;
  author?: string;
  author_url?: string;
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

  if (loading) return <div className="text-center py-16 text-gray-400">Loading...</div>;
  if (!destination) return <div className="text-center py-16 text-gray-400">Not Found</div>;

  const heroImage =
    destination.image ??
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80";

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1220] to-[#1A2235] text-[#F9F6E8] overflow-hidden">
      <HeroSection image={heroImage} title={destination.name} author={destination.hero_meta} />

      <Section title="Places to Visit" subtitle="The Essentials" items={destination.spots} />
      <Section title="Culture & Traditions" subtitle="Local Life" items={destination.culture} />
      <Section title="Local Foods & Cuisine" subtitle="Taste of the Region" items={destination.food} />
      <Section title="Festivals & Local Life" subtitle="Celebrations" items={destination.festivals} />

      <HotelSection destination={destination} />
    </div>
  );
}

/* 🎬 HERO SECTION — Cinematic Frosted Layout */
function HeroSection({
  image,
  title,
  author,
}: {
  image: string;
  title: string;
  author?: { author: string | null; author_url: string | null } | null;
}) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 300], [0, 100]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0.6]);

  return (
    <motion.section
      style={{ y, opacity }}
      className="relative w-full h-[80vh] overflow-hidden rounded-b-[80px]"
    >
      {/* Background Image */}
      <motion.img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover brightness-[0.65]"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-[#0B1220]/40 to-[#0B1220]/90" />

      {/* Frosted Glass Text Box */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 flex flex-col items-center justify-center text-center h-full px-6"
      >
        <div className="backdrop-blur-md bg-white/10 border border-[#D4AF37]/40 rounded-3xl py-8 px-10 max-w-3xl shadow-[0_0_30px_rgba(212,175,55,0.15)]">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#F9F6E8] drop-shadow-md">
            {title}
          </h1>
          <p className="mt-3 text-[#C5C9D3] text-lg">
            An intimate journey through the sights, flavors, and soul of {title}.
          </p>
          <div className="mt-6 w-16 h-[2px] bg-[#D4AF37]/70 mx-auto"></div>
        </div>
      </motion.div>

      {/* Photo credit */}
      {author?.author && (
        <div className="absolute bottom-0 right-0 bg-black/40 px-3 py-1 text-xs text-gray-300 rounded-tl-md">
          Photo by{" "}
          <a
            href={author.author_url ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {author.author}
          </a>
          {" "}on <a href="https://unsplash.com" className="underline">Unsplash</a>
        </div>
      )}

      {/* Bottom Glow Accent */}
      <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-[#D4AF37]/20 to-transparent blur-2xl"></div>
    </motion.section>
  );
}

/* 📰 Editorial Content Section */
function Section({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: Item[];
}) {
  return (
    <section className="max-w-6xl mx-auto py-16 px-6 border-b border-[#2E3A56]/40">
      <div className="text-center mb-12">
        <p className="uppercase tracking-widest text-sm text-[#D4AF37] mb-1">{subtitle}</p>
        <div className="inline-block relative">
          <h2 className="text-3xl font-serif font-bold text-[#F5EEDC]">{title}</h2>
          <div className="absolute -bottom-2 left-1/2 w-16 h-[2px] bg-[#D4AF37]/60 -translate-x-1/2"></div>
        </div>
      </div>

      <div className="flex flex-col gap-10">
        {items.map((item, index) => (
          <Card key={index} item={item} index={index} />
        ))}
      </div>
    </section>
  );
}

/* 🪄 Editorial Card */
function Card({ item, index }: { item: Item; index: number }) {
  return (
    <motion.div
      whileHover={{ rotateX: 2, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 180, damping: 12 }}
      className={`flex flex-col lg:flex-row ${
        index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
      } bg-[#1A2235] border border-[#2E3A56] rounded-3xl overflow-hidden hover:shadow-[0_10px_40px_rgba(212,175,55,0.15)] transition-all`}
    >
      <div className="lg:w-2/5">
        <img
          src={item.image ?? "https://placehold.co/1200x800"}
          alt={item.name}
          className="w-full h-64 lg:h-full object-cover brightness-[0.9]"
        />
      </div>
      <div className="lg:w-3/5 p-8 flex flex-col justify-center">
        <h3 className="text-2xl font-serif font-semibold mb-3 text-[#F9F6E8]">{item.name}</h3>
        <p className="text-[#B0B7C3] text-sm leading-relaxed mb-4">{item.info}</p>
        {item.author && (
          <p className="text-xs text-[#8C93A8] italic">
            Photo by{" "}
            <a
              href={item.author_url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#D4AF37]"
            >
              {item.author}
            </a>
          </p>
        )}
      </div>
    </motion.div>
  );
}

/* 🏨 Hotels Section */
function HotelSection({ destination }: { destination: DestinationDetails }) {
  return (
    <section className="bg-[#111827] text-[#F9F6E8] py-20 px-6 rounded-t-[80px] shadow-inner">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-serif font-bold text-center mb-12 text-[#F5EEDC] tracking-wide">
          Top Hotels in {destination.name}
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {destination.hotels?.length ? (
            destination.hotels.map((hotel) => (
              <motion.div
                key={hotel.id}
                whileHover={{ y: -5, scale: 1.02, rotateX: 2 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="bg-[#1A2235] rounded-2xl overflow-hidden border border-[#2E3A56]
                           shadow-[0_15px_35px_rgba(0,0,0,0.5)] hover:shadow-[0_20px_50px_rgba(212,175,55,0.25)] transition-all"
              >
                <div className="relative">
                  <img
                    src={hotel.photo ?? "https://placehold.co/800x600"}
                    alt={hotel.name}
                    className="w-full h-56 object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-[#D4AF37] text-[#0B1220] text-xs font-semibold px-3 py-1 rounded-full shadow-md">
                    ⭐ {hotel.rating}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-semibold mb-1">{hotel.name}</h3>
                  <p className="text-sm text-[#B0B7C3]">{hotel.address}</p>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-400 col-span-full">No hotel data available.</p>
          )}
        </div>
      </div>
    </section>
  );
}
