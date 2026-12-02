import { Globe, Lock, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { RemoteImage } from "@/components/ui/remote-image";
import { getCurrentUser } from "@/lib/auth";
import { listTrips } from "@/lib/trips";

export const metadata: Metadata = { title: "My trips" };

export default async function TripsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?callbackUrl=/trips");
  const trips = await listTrips(user.id);

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">My trips</h1>
          <p className="mt-1 text-muted-foreground">
            {trips.length ? `${trips.length} saved ${trips.length === 1 ? "trip" : "trips"}` : "Nothing saved yet."}
          </p>
        </div>
        <Link href="/plan" className={buttonVariants({ variant: "accent" })}>
          <Plus /> New trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="surface flex flex-col items-center p-12 text-center">
          <span className="text-5xl" aria-hidden>🧭</span>
          <h2 className="mt-4 text-2xl font-semibold">Your next adventure starts here</h2>
          <p className="mt-2 max-w-sm text-muted-foreground">Plan a trip, then hit “Save trip” to keep it here.</p>
          <Link href="/plan" className={buttonVariants({ variant: "primary", className: "mt-6" })}>
            Plan a trip
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((t) => (
            <Link key={t.id} href={`/trips/${t.id}`} className="group surface overflow-hidden transition hover:-translate-y-0.5">
              <div className="relative aspect-[16/9] bg-muted">
                <div className="absolute inset-0 grid place-items-center text-4xl">🗺️</div>
                <RemoteImage src={t.image ?? undefined} className="relative h-full w-full object-cover" />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs text-white">
                  {t.isPublic ? <Globe className="size-3" /> : <Lock className="size-3" />}
                  {t.isPublic ? "Public" : "Private"}
                </span>
              </div>
              <div className="p-4">
                <h2 className="font-sans text-lg font-semibold group-hover:text-accent">{t.destination}</h2>
                <p className="text-sm text-muted-foreground">
                  {t.days} {t.days === 1 ? "day" : "days"} · saved {t.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
