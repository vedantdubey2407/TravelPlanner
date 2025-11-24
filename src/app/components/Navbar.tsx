"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import {
  Moon,
  Sun,
  MapPin,
  Globe,
  Hotel,
  Briefcase,
  Menu,
  X,
  CalendarCheck,
  ChevronDown,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const user = session?.user;

  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setFeaturesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Auto close dropdown & mobile menu on route change
  useEffect(() => {
    setFeaturesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  if (!mounted) return null;

  return (
    <nav
      className={`fixed top-0 w-full z-[999] transition-all duration-300 ${
        scrolled
          ? "bg-white/90 dark:bg-gray-900/90 shadow-lg backdrop-blur-xl border-b border-gray-200 dark:border-gray-700"
          : "bg-transparent backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between py-4 px-6">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-blue-400 text-transparent bg-clip-text"
        >
          TravelVista
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex flex-1 justify-center gap-10 text-[15px] font-medium relative">
          {/* Features Dropdown - FIXED VERSION */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setFeaturesOpen((p) => !p)}
              className="flex items-center gap-1 cursor-pointer hover:text-blue-500 dark:hover:text-blue-400 transition"
            >
              Features
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  featuresOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {featuresOpen && (
              <div
                className="absolute left-1/2 -translate-x-1/2 top-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 
                rounded-2xl shadow-xl p-6 grid grid-cols-2 gap-6 w-[400px] z-[999] animate-in fade-in slide-in-from-top-2"
              >
                <Link
                  href="/planner"
                  className="flex items-start gap-3 hover:text-blue-500 transition"
                  onClick={() => setFeaturesOpen(false)}
                >
                  <MapPin className="w-5 text-blue-500" />
                  <div>
                    <p className="font-semibold">Smart Trip Planner</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      AI itinerary tailored to you
                    </p>
                  </div>
                </Link>

                <Link
                  href="/destinations"
                  className="flex items-start gap-3 hover:text-blue-500 transition"
                  onClick={() => setFeaturesOpen(false)}
                >
                  <Globe className="w-5 text-purple-500" />
                  <div>
                    <p className="font-semibold">Destinations</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Explore iconic places
                    </p>
                  </div>
                </Link>

                <Link
                  href="/hotels"
                  className="flex items-start gap-3 hover:text-blue-500 transition"
                  onClick={() => setFeaturesOpen(false)}
                >
                  <Hotel className="w-5 text-green-500" />
                  <div>
                    <p className="font-semibold">Hotel Finder</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Top-rated stays & deals
                    </p>
                  </div>
                </Link>

                <Link
                  href="/packages"
                  className="flex items-start gap-3 hover:text-blue-500 transition"
                  onClick={() => setFeaturesOpen(false)}
                >
                  <Briefcase className="w-5 text-orange-500" />
                  <div>
                    <p className="font-semibold">Travel Packages</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Curated tours & experiences
                    </p>
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Bookings */}
          <Link
            href="/bookings"
            className="hover:text-blue-500 dark:hover:text-blue-400 transition flex items-center gap-1"
          >
            <CalendarCheck className="w-4" /> Bookings
          </Link>

          <Link
            href="/pricing"
            className="hover:text-blue-500 dark:hover:text-blue-400 transition"
          >
            Pricing
          </Link>

          <Link
            href="/blog"
            className="hover:text-blue-500 dark:hover:text-blue-400 transition"
          >
            Blog
          </Link>
        </div>

        {/* Right Side */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {!user ? (
            <>
              <Link
                href="/signin"
                className="text-sm font-medium hover:text-blue-500"
              >
                Login
              </Link>
              <Link href="/signup">
                <Button className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md">
                  Sign Up
                </Button>
              </Link>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Avatar className="cursor-pointer border border-gray-300">
                  <AvatarImage src={user.image ?? ""} />
                  <AvatarFallback className="bg-blue-600 text-white">
                    {user.name?.charAt(0).toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-red-600"
                >
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-t border-gray-700 px-6 py-6">
          <div className="flex flex-col gap-5 text-lg font-medium">
            <Link href="/planner" onClick={() => setMobileOpen(false)}>
              Smart Trip Planner
            </Link>
            <Link href="/destinations" onClick={() => setMobileOpen(false)}>
              Destinations
            </Link>
            <Link href="/hotels" onClick={() => setMobileOpen(false)}>
              Hotels
            </Link>
            <Link href="/packages" onClick={() => setMobileOpen(false)}>
              Packages
            </Link>
            <Link href="/bookings" onClick={() => setMobileOpen(false)}>
              Bookings
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>
              Pricing
            </Link>
            <Link href="/blog" onClick={() => setMobileOpen(false)}>
              Blog
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-4">
            {!user ? (
              <>
                <Link
                  href="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 border rounded-xl hover:bg-gray-200 dark:hover:bg-gray-800 transition"
                >
                  Login
                </Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white">
                    Sign Up
                  </Button>
                </Link>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="text-red-600 font-semibold py-2 border rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
