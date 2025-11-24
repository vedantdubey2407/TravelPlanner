// app/(routes)/packages/page.tsx
import { fetchPackages } from "@/lib/packagesData";
import { PackageCard } from "@/app/components/PackageCard";
import type { TravelPackage } from "@/types/package";

// ✅ Ensure SSR fetch always updates
export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  // ✅ fetchPackages already returns Promise<TravelPackage[]>
  const packages = await fetchPackages();

  return (
    <div className="px-6 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Featured Travel Packages ✈️
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {packages.map((pack: TravelPackage) => (
          <PackageCard key={pack.id} pkg={pack} />
        ))}
      </div>
    </div>
  );
}
