// app/packages/page.tsx
import packages from "@/data/packages.json";
import { PackageCard } from "@/app/components/PackageCard";

export default function PackagesPage() {
  return (
    <div className="px-6 py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Tour Packages</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {packages.map((p) => (
          <PackageCard key={p.id} pkg={p} />
        ))}
      </div>
    </div>
  );
}
