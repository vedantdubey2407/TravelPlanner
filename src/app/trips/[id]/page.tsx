import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItineraryView } from "@/components/planner/itinerary-view";
import { SavedTripActions } from "@/components/planner/trip-actions";
import { getCurrentUser } from "@/lib/auth";
import { getTripForViewer } from "@/lib/trips";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentUser();
  const trip = await getTripForViewer(id, user?.id);
  if (!trip) return { title: "Trip not found" };
  return {
    title: trip.title,
    description: trip.plan.overview.slice(0, 160),
    openGraph: { images: trip.image ? [trip.image] : [] },
  };
}

export default async function TripPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const trip = await getTripForViewer(id, user?.id);
  if (!trip) notFound();

  return (
    <div className="container-page py-8">
      {trip.isOwner ? (
        <Link href="/trips" className="no-print mb-4 inline-block text-sm text-muted-foreground hover:text-foreground">
          ← All trips
        </Link>
      ) : (
        <p className="no-print mb-4 text-sm text-muted-foreground">
          Shared itinerary ·{" "}
          <Link href="/plan" className="font-medium text-accent hover:underline">
            Plan your own →
          </Link>
        </p>
      )}
      <ItineraryView plan={trip.plan} actions={<SavedTripActions id={trip.id} isOwner={trip.isOwner} initialPublic={trip.isPublic} />} />
    </div>
  );
}
