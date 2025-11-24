"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";


interface BookingProps {
  price: number; // expects ₹ price as number
  packageName: string;
}

export default function PackageBookingAction({ price, packageName }: BookingProps) {
  const [open, setOpen] = useState(false);
  const [travelers, setTravelers] = useState(1);
  const [date, setDate] = useState("");

  const totalPrice = price * travelers;

  const handleBooking = () => {
    alert(`
✅ Booking Request Sent!

Package: ${packageName}
Travel Date: ${date}
Travelers: ${travelers}
Total Price: ₹${totalPrice}
    `);

    setOpen(false);
  };

  return (
    <>
      {/* Book Now Button */}
      <Button
        className="w-full mt-6 py-5 text-lg rounded-2xl bg-blue-600 hover:bg-blue-500 transition-all"
        onClick={() => setOpen(true)}
      >
        Book Now →
      </Button>

      {/* Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-gray-900 border border-white/20 text-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{packageName}</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Select Date */}
            <div>
              <label className="text-sm text-blue-200">Travel Date</label>
              <input
                type="date"
                className="mt-1 w-full p-2 rounded-lg bg-gray-800 border border-gray-700"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {/* Travelers */}
            <div>
              <label className="text-sm text-blue-200">Number of Travelers</label>
              <input
                type="number"
                min={1}
                className="mt-1 w-full p-2 rounded-lg bg-gray-800 border border-gray-700"
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
              />
            </div>

            {/* Price Summary */}
            <div className="text-lg font-semibold text-blue-400">
              Total: ₹{totalPrice.toLocaleString()}
            </div>

            {/* Confirm Button */}
            <Button
              className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-500"
              onClick={handleBooking}
            >
              Confirm Booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
