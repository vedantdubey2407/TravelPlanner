import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { tripPlanSchema } from "@/lib/planner/schema";
import { createTrip, listTrips } from "@/lib/trips";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to see your trips." }, { status: 401 });
  return NextResponse.json(await listTrips(user.id));
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to save trips." }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (JSON.stringify(body ?? "").length > 500_000) {
    return NextResponse.json({ error: "Trip is too large." }, { status: 413 });
  }
  const parsed = tripPlanSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid trip data." }, { status: 400 });

  const id = await createTrip(user.id, parsed.data);
  return NextResponse.json({ id }, { status: 201 });
}
