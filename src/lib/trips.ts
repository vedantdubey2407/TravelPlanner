import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { getDb, schema } from "./db";
import { tripPlanSchema, type TripPlan } from "./planner/schema";

export async function listTrips(userId: string) {
  const db = await getDb();
  return db
    .select({
      id: schema.trips.id,
      title: schema.trips.title,
      destination: schema.trips.destination,
      days: schema.trips.days,
      image: schema.trips.image,
      isPublic: schema.trips.isPublic,
      createdAt: schema.trips.createdAt,
    })
    .from(schema.trips)
    .where(eq(schema.trips.userId, userId))
    .orderBy(desc(schema.trips.createdAt));
}

export async function createTrip(userId: string, plan: TripPlan) {
  const db = await getDb();
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  await db.insert(schema.trips).values({
    id,
    userId,
    title: `${plan.request.days} days in ${plan.destination.name}`,
    destination: plan.destination.name,
    days: plan.request.days,
    image: plan.destination.image ?? plan.places.find((p) => p.image)?.image ?? null,
    data: plan,
  });
  return id;
}

/** Returns the trip if the viewer owns it or it has been shared publicly. */
export async function getTripForViewer(id: string, viewerId?: string | null) {
  const db = await getDb();
  const trip = await db.query.trips.findFirst({ where: eq(schema.trips.id, id) });
  if (!trip) return null;
  const isOwner = !!viewerId && trip.userId === viewerId;
  if (!isOwner && !trip.isPublic) return null;
  const parsed = tripPlanSchema.safeParse(trip.data);
  if (!parsed.success) return null;
  return { ...trip, plan: parsed.data, isOwner };
}

export async function setTripVisibility(id: string, userId: string, isPublic: boolean) {
  const db = await getDb();
  const res = await db
    .update(schema.trips)
    .set({ isPublic })
    .where(and(eq(schema.trips.id, id), eq(schema.trips.userId, userId)));
  return res.rowsAffected > 0;
}

export async function deleteTrip(id: string, userId: string) {
  const db = await getDb();
  const res = await db.delete(schema.trips).where(and(eq(schema.trips.id, id), eq(schema.trips.userId, userId)));
  return res.rowsAffected > 0;
}
