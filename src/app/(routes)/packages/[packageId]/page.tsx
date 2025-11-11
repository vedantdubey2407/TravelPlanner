import { notFound } from "next/navigation";
import { getPackageById } from "@/lib/packagesData";

export default async function PackageDetailPage({ params }: { params: { packageId: string } }) {
  const pack = await getPackageById(Number(params.packageId));
  if (!pack) return notFound();

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <img
        src={pack.image}
        alt={pack.name}
        className="w-full h-80 object-cover rounded-xl shadow-md mb-6"
      />

      <h1 className="text-3xl font-bold mb-2">{pack.name}</h1>

      <div className="flex justify-between items-center mb-6">
        <span className="text-blue-600 dark:text-blue-400 font-medium">
          ⭐ {pack.rating || "4.5"}
        </span>
        <span className="text-lg font-semibold">
          {pack.duration} • {pack.price}
        </span>
      </div>

      <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
        {pack.description ||
          "Enjoy an unforgettable travel experience with curated stays, sightseeing, and activities."}
      </p>
    </div>
  );
}
