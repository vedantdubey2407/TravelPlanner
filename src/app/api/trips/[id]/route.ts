import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { deleteTrip, getTripForViewer, setTripVisibility } from "@/lib/trips";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const user = await getCurrentUser();
  const trip = await getTripForViewer(id, user?.id);
  if (!trip) return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  return NextResponse.json(trip.plan);
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = z.object({ isPublic: z.boolean() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const ok = await setTripVisibility(id, user.id, parsed.data.isPublic);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Trip not found." }, { status: 404 });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const ok = await deleteTrip(id, user.id);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Trip not found." }, { status: 404 });
}
