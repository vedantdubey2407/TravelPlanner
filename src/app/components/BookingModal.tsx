"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  packageName: string;
  price: number;
}

export default function BookingModal({ open, onClose, packageName, price }: BookingModalProps) {
  const [date, setDate] = useState("");
  const [travelers, setTravelers] = useState(1);

  const totalPrice = travelers * price;

  const handleConfirm = () => {
    console.log({
      packageName,
      date,
      travelers,
      totalPrice,
    });
    alert("✅ Booking details saved! (connect to payment next)");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[9999]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-gray-900 p-8 rounded-2xl max-w-lg w-full shadow-2xl border border-white/20"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
          >
            <h2 className="text-2xl font-bold mb-4">
              Book: <span className="text-blue-500">{packageName}</span>
            </h2>

            <label className="block text-sm mb-2">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full mb-4 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700"
            />

            <label className="block text-sm mb-2">Number of Travelers</label>
            <input
              type="number"
              min={1}
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              className="w-full mb-6 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700"
            />

            <p className="text-lg font-semibold mb-6">
              Total Price: <span className="text-blue-400">₹{totalPrice}</span>
            </p>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button className="bg-blue-600 hover:bg-blue-500" onClick={handleConfirm}>
                Confirm Booking →
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
