"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import BookingModal from "@/app/components/BookingModal";
import { TravelPackage } from "@/types/package";

export default function BookingSection({ pack }: { pack: TravelPackage }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:w-[320px] lg:sticky lg:top-24 bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-6 shadow-xl">
      <p className="text-3xl font-extrabold text-blue-400">₹{pack.price}</p>

      {pack.rating && (
        <p className="mt-2 text-blue-200 text-lg">⭐ {pack.rating.toFixed(1)} / 5</p>
      )}

      <Button
        className="w-full mt-6 py-5 text-lg rounded-2xl bg-blue-600 hover:bg-blue-500 transition-all"
        onClick={() => setOpen(true)}
      >
        Book Now →
      </Button>

      <p className="text-xs text-gray-400 mt-3 text-center">
        Prices may vary depending on travel dates.
      </p>

      {/* MODAL */}
      <BookingModal
        open={open}
        onClose={() => setOpen(false)}
        packageName={pack.name}
        price={Number(pack.price)}
      />
    </div>
  );
}
