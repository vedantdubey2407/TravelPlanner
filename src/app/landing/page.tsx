"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Image from "next/image";
import GradientDivider from "@/app/components/GradientDivider";

export default function Landing() {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#00132E] via-[#002845] to-[#001B30] text-white overflow-hidden">

      {/* Glow Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 left-0 w-[420px] h-[420px] bg-blue-600/30 blur-[180px]" />
        <div className="absolute bottom-0 right-0 w-[480px] h-[480px] bg-purple-600/25 blur-[200px]" />
      </div>

      {/* ================= HERO SECTION ================= */}
      <main className="relative z-10 flex flex-col items-center text-center pt-36 px-6">

        <motion.h1
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-6xl sm:text-7xl font-extrabold leading-tight max-w-4xl tracking-tight"
        >
          Stop Guessing. Travel <span className="text-blue-400">Smarter</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-xl text-blue-100 max-w-3xl mt-6"
        >
          AI builds your personalized travel itinerary in seconds — routes, hotels, hidden gems & experiences perfectly matched to your vibe.
        </motion.p>

        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          <Link href="/signup">
            <Button className="mt-10 text-lg px-12 py-5 rounded-2xl bg-blue-600 hover:bg-blue-500 shadow-[0_0_28px_rgba(56,132,255,0.75)] hover:shadow-[0_0_40px_rgba(56,132,255,1)] transition-all font-semibold">
              Start Planning Free →
            </Button>
          </Link>
        </motion.div>

        <p className="text-sm text-blue-100 mt-5 opacity-80">
          Trusted by travelers across 40+ countries 🌍
        </p>

        {/* ===== Hero Mockup ===== */}
        <motion.div
          initial={{ opacity: 0, y: 45 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.8 }}
          className="relative mt-16 group"
        >
          <div className="absolute -inset-8 rounded-[40px] bg-gradient-to-r from-blue-500/30 to-purple-500/30 blur-[80px] opacity-60 group-hover:opacity-90 transition-all duration-700"></div>

          <motion.div
            whileHover={{ y: -10 }}
            transition={{ type: "spring", stiffness: 90 }}
            className="relative"
          >
            <Image
              src="/hero-travel.png"   // ✅ UPDATED TO CORRECT FILE NAME
              width={1050}
              height={650}
              alt="AI Travel Planner Mockup"
              className="rounded-[32px] shadow-[0_0_80px_rgba(0,0,0,0.45)] border border-white/10"
            />

            <div className="absolute inset-0 rounded-[32px] pointer-events-none bg-gradient-to-t from-transparent via-white/10 to-white/40 opacity-40 mix-blend-overlay"></div>
          </motion.div>
        </motion.div>

      </main>

      <GradientDivider />

      {/* ================= FEATURES ================= */}
      <section className="relative z-10 max-w-7xl mx-auto mt-10 px-6 text-center">
        <h2 className="text-4xl font-bold mb-14">Plan Smarter, Travel Better ✨</h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {[
            { icon: "🧭", title: "AI Itinerary", desc: "Plans tailored to your interests." },
            { icon: "🏨", title: "Hotel Matcher", desc: "Find stays that fit your budget & vibe." },
            { icon: "🌍", title: "Hidden Gems", desc: "Discover unique places locals love." },
            { icon: "💸", title: "Smart Budgeting", desc: "Travel more while spending less." },
          ].map((f, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.07 }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-lg"
            >
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-xl mb-2">{f.title}</h3>
              <p className="text-blue-100/90 text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <GradientDivider />

      {/* ================= TESTIMONIALS ================= */}
      <section className="max-w-7xl mx-auto mt-5 px-6 text-center">
        <h2 className="text-4xl font-bold mb-12">What Travelers Say ❤️</h2>

        <div className="grid md:grid-cols-3 gap-10">
          {[
            { name: "Aarav", place: "India", quote: "Saved hours of planning — Goa trip was PERFECT." },
            { name: "Sophia", place: "USA", quote: "Felt like a local guided me." },
            { name: "Luca", place: "Italy", quote: "Planned our Bali honeymoon. Magical." },
          ].map((t, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.06 }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-lg shadow-lg"
            >
              <p className="italic text-blue-100 mb-4">“{t.quote}”</p>
              <h4 className="font-semibold text-white">{t.name}</h4>
              <p className="text-sm text-blue-200">{t.place}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <GradientDivider />

      {/* ================= FINAL CTA ================= */}
      <section className="text-center mt-20 mb-32 px-6">
        <h2 className="text-4xl font-extrabold mb-4">Ready to Start Your Journey?</h2>
        <p className="text-blue-100 mb-8 text-lg">Your next adventure is one click away.</p>
        <Link href="/signup">
          <Button className="text-lg px-12 py-5 rounded-2xl bg-blue-600 hover:bg-blue-500 transition-all font-semibold">
            Start Planning Free →
          </Button>
        </Link>
      </section>

    </div>
  );
}
