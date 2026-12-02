import { NextResponse } from "next/server";
import { z } from "zod";
import { features } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { streamChat } from "@/lib/services/gemini";

export const maxDuration = 60;

const chatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(30),
  context: z.string().max(6000).optional(),
});

const SYSTEM = `You are Wayfarer, the friendly travel assistant inside TravelPlanner.
Give concise, practical, specific answers (use short markdown lists when helpful).
You help with destinations, itineraries, local food, transport, budgets, visas-in-general, safety and packing.
If you are unsure about something time-sensitive (prices, rules, opening hours), say so and suggest checking an official source.
Politely steer off-topic requests back to travel.`;

export async function POST(req: Request) {
  const parsed = chatSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  if (!features.ai) {
    return new Response(
      "The AI assistant isn't switched on yet. Add a free `GEMINI_API_KEY` to `.env.local` (get one at aistudio.google.com) and restart the server. The trip planner itself works without it!",
      { headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const limit = rateLimit(`chat:${clientIp(req)}`, 30, 10 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: `Slow down a little — try again in ${limit.retryAfter}s.` }, { status: 429 });

  const { messages, context } = parsed.data;
  const system = context ? `${SYSTEM}\n\nThe user is currently looking at this trip plan:\n${context}` : SYSTEM;

  try {
    const stream = await streamChat(system, messages);
    return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[api/chat]", err);
    return NextResponse.json({ error: "The assistant is unavailable right now." }, { status: 502 });
  }
}
