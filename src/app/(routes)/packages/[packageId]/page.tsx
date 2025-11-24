import { notFound } from "next/navigation";
import { fetchPackages } from "@/lib/packagesData";
import { TravelPackage } from "@/types/package";
import BookingSection from "./BookingSection"; // ✅ client component

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ packageId: string }>;
}) {
  // ✅ Unwrap the promise
  const { packageId } = await params;
  const id = Number(packageId);

  // ✅ Fetch packages
  const packages: TravelPackage[] = await fetchPackages();

  // ✅ Find matching one
  const pack = packages.find((p) => p.id === id);
  if (!pack) return notFound();

  return (
    <div className="min-h-screen text-white">

      {/* ================= HERO IMAGE ================= */}
      <div className="relative w-full h-[60vh]">
        <img
          src={pack.image}
          alt={pack.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/80"></div>

        <div className="absolute bottom-6 left-6 sm:left-12">
          <h1 className="text-4xl sm:text-6xl font-extrabold">{pack.name}</h1>
          <p className="mt-2 text-lg text-blue-200">⏱️ {pack.duration}</p>
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-12 py-12 px-6">

        {/* LEFT SECTION */}
        <div className="flex-1">
          <p className="text-gray-300 leading-relaxed text-lg">{pack.description}</p>

          {Array.isArray(pack.destinationsIncluded) && pack.destinationsIncluded.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-3">🌍 Destinations Included</h2>
              <div className="flex flex-wrap gap-3">
                {pack.destinationsIncluded.map((d, i) => (
                  <span
                    key={i}
                    className="text-sm bg-blue-600/20 border border-blue-500/40 px-3 py-1 rounded-full text-blue-200"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ✅ RIGHT SIDEBAR (Client Component) */}
        <BookingSection pack={pack} />
      </div>
    </div>
  );
}
