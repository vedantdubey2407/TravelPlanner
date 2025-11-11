import { NextResponse } from "next/server";
import { classifyIntent } from "@/lib/nlp/intent";
import { extractDestination } from "@/lib/nlp/ner";
import { rewriteResponse } from "@/lib/nlp/rewrite";
import { getDestinationData } from "@/app/api/destination/shared";

function formatData(data: any, intent: string) {
  if (!data) return "No travel information found.";

  let result = "";

  if (intent === "hotels" && data.hotels?.length) {
    result += `🏨 Popular Hotels:\n`;
    data.hotels.slice(0, 6).forEach((h: any, i: number) => {
      result += `${i + 1}. ${h.name} — ⭐ ${h.rating ?? "N/A"}\n`;
    });
  }

  if ((intent === "attractions" || intent === "trip_plan") && data.spots?.length) {
    result += `🌍 Top Places to Visit:\n`;
    data.spots.slice(0, 6).forEach((p: any, i: number) => {
      result += `${i + 1}. ${p.name} — ${p.info ?? p.description ?? ""}\n`;
    });
  }

  if (intent === "food" && data.food?.length) {
    result += `🍽️ Local Foods to Try:\n`;
    data.food.slice(0, 6).forEach((f: any, i: number) => {
      result += `${i + 1}. ${f.name} — ${f.info}\n`;
    });
  }

  if (intent === "general_info" && data.culture?.length) {
    result += `🎭 Cultural Highlights:\n`;
    data.culture.slice(0, 6).forEach((c: any, i: number) => {
      result += `${i + 1}. ${c.name} — ${c.info}\n`;
    });
  }

  return result.trim();
}

export async function POST(req: Request) {
  const { message, lastDestination } = await req.json();

  // Detect what user is asking
  const intent = await classifyIntent(message);

  // ✅ Proper destination extraction (with await)
  let destination = await extractDestination(message);

  // If not found in message, use memory
  if (!destination) destination = lastDestination;

  // Still no destination → ask user
  if (!destination) {
    return NextResponse.json({
      reply: "Tell me which place you're asking about 😊🌍",
    });
  }

  // ✅ Normalize text safely
  destination = destination.charAt(0).toUpperCase() + destination.slice(1).toLowerCase();

  // Fetch travel info (spots / hotels / culture / food)
  const data = await getDestinationData(destination);

  if (!data) {
    return NextResponse.json({
      reply: `Hmm, I couldn't find much info on **${destination}** 🤔 Try another city.`,
      destination,
    });
  }

  // Select specific content based on intent
  const formatted = formatData(data, intent);

  // Rewrite nicely using Flan-T5
  const friendlyResponse = await rewriteResponse(`
You are a warm and friendly travel guide.
Keep answers short, clear, cheerful and helpful.

Destination: ${destination}

Information:
${formatted}
  `);

  return NextResponse.json({
    reply: friendlyResponse,
    destination, // ✅ persists for next question
  });
}
