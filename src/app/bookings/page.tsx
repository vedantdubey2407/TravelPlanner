import Link from "next/link";
import { Plane, Train, Bus } from "lucide-react";

// This is a simple Server Component, so no "use client" needed.
export default function BookingsPage() {
  const options = [
    {
      name: "Book Flights",
      href: "/bookings/flights",
      icon: <Plane className="w-10 h-10 text-blue-500" />,
      description: "Find the best deals on flights.",
    },
    {
      name: "Book Trains",
      href: "/bookings/trains",
      icon: <Train className="w-10 h-10 text-green-500" />,
      description: "Search for train tickets and routes.",
    },
    {
      name: "Book Buses",
      href: "/bookings/buses",
      icon: <Bus className="w-10 h-10 text-orange-500" />,
      description: "Find bus routes for your travel.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <h1 className="text-4xl font-bold text-center mb-12">
        Book Your Trip
      </h1>
      <div className="grid md:grid-cols-3 gap-8">
        {options.map((option) => (
          <Link
            key={option.name}
            href={option.href}
            className="group p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-full">
                {option.icon}
              </div>
              <h2 className="text-2xl font-bold mt-6">{option.name}</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {option.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}