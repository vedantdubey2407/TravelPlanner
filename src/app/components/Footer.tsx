"use client";

import Link from "next/link";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#00121F] text-gray-300 border-t border-white/10">
      <div className="container px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        <div>
          <h2 className="text-xl font-bold text-white">TravelVista AI ✈️</h2>
          <p className="mt-3 text-sm text-gray-400 leading-relaxed">
            AI-powered travel planning to craft unforgettable journeys worldwide.
          </p>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/destinations" className="hover:text-blue-400">Destinations</Link></li>
            <li><Link href="/planner" className="hover:text-blue-400">Trip Planner</Link></li>
            <li><Link href="/hotels" className="hover:text-blue-400">Hotels</Link></li>
            <li><Link href="/packages" className="hover:text-blue-400">Packages</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-blue-400">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-blue-400">Contact</Link></li>
            <li><Link href="/careers" className="hover:text-blue-400">Careers</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-white">Legal</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/privacy" className="hover:text-blue-400">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-blue-400">Terms of Service</Link></li>
            <li><Link href="/refunds" className="hover:text-blue-400">Refund Policy</Link></li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-6 px-8 flex flex-col sm:flex-row justify-between items-center text-sm">

        <p className="text-gray-400">
          © {new Date().getFullYear()} TravelVista AI. All Rights Reserved.
        </p>

        <div className="flex gap-4 mt-3 sm:mt-0 text-gray-400">
          <Link href="#"><Facebook className="w-5 hover:text-blue-400" /></Link>
          <Link href="#"><Instagram className="w-5 hover:text-blue-400" /></Link>
          <Link href="#"><Twitter className="w-5 hover:text-blue-400" /></Link>
          <Link href="#"><Youtube className="w-5 hover:text-blue-400" /></Link>
        </div>

      </div>
    </footer>
  );
}
