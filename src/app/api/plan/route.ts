import { NextResponse } from "next/server";
import { features } from "@/lib/env";
import { generatePlan, PlanError } from "@/lib/planner/generate";
import { planRequestSchema } from "@/lib/planner/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

export async function POST(req: Request) {
  const limit = rateLimit(`plan:${clientIp(req)}`, features.ai ? 10 : 30, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `You're planning fast! Try again in ${limit.retryAfter}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const parsed = planRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  try {
    const { aiError, ...plan } = (await generatePlan(parsed.data)) as Awaited<ReturnType<typeof generatePlan>> & { aiError?: string };
    // Show the AI failure reason while developing locally; never in production.
    return NextResponse.json(process.env.NODE_ENV === "production" || !aiError ? plan : { ...plan, aiError });
  } catch (err) {
    if (err instanceof PlanError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[api/plan]", err);
    return NextResponse.json({ error: "Something went wrong while planning. Please try again." }, { status: 500 });
  }
}
