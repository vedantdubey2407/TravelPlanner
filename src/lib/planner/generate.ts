import "server-only";
import { ZodError } from "zod";
import { features } from "../env";
import { settle } from "../http";
import { TTLCache } from "../cache";
import { geocode } from "../services/geocode";
import { findPlaces, getSummary } from "../services/wikipedia";
import { getWeather } from "../services/weather";
import { generateJson } from "../services/gemini";
import { buildFallbackPlan, PER_DAY } from "./fallback";
import { enrichDays, normalizeDays } from "./enrich";
import {
  aiPlanSchema,
  activitySchema,
  daySchema,
  type AiPlan,
  type Destination,
  type PlanRequest,
  type TripPlan,
} from "./schema";
import { describeWeather } from "../weather-codes";

export class PlanError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

const cache = new TTLCache<TripPlan>(100, 1000 * 60 * 30);

/** What we ask the model to write — no coordinates/images, those come from real data. */
const modelPlanSchema = aiPlanSchema.extend({
  days: daySchema
    .extend({ activities: activitySchema.omit({ lat: true, lon: true, image: true, url: true }).array().min(1).max(6) })
    .array()
    .min(1)
    .max(14),
});

const SYSTEM = `You are an expert local travel planner. You write practical, specific, realistic itineraries.
Rules:
- Prefer the REAL places from the candidate list; when an activity is at one of them, set "placeName" to its exact name from the list.
- Keep each day geographically tight (use the coordinates to group nearby places) and order stops sensibly.
- Respect the traveller's pace, interests and budget tier. Include meals and local food where it fits.
- "cost" is the per-person cost of that activity in the requested currency (0 if free). Budget totals are for the whole group for the whole trip.
- Never invent opening hours or exact ticket prices you are unsure of; give realistic estimates.
- Output only JSON matching the schema.`;

function buildPrompt(
  req: PlanRequest,
  dest: { name: string; displayName: string; summary?: string },
  places: { name: string; category?: string; description?: string; lat: number; lon: number }[],
  weatherLine: string | null,
) {
  const list = places
    .slice(0, 30)
    .map((p) => `- ${p.name} [${p.category ?? "sight"}] (${p.lat.toFixed(3)}, ${p.lon.toFixed(3)})${p.description ? ` — ${p.description}` : ""}`)
    .join("\n");

  return `Plan a ${req.days}-day trip to ${dest.displayName}.
Travellers: ${req.travelers}. Budget tier: ${req.budget}. Currency: ${req.currency}. Pace: ${req.pace} (about ${PER_DAY[req.pace]} activities a day).
Interests: ${req.interests.length ? req.interests.join(", ") : "a balanced mix"}.
${req.startDate ? `Start date: ${req.startDate}.` : "Dates are flexible."}
${weatherLine ? `Weather: ${weatherLine}` : ""}
${dest.summary ? `About the destination: ${dest.summary.slice(0, 600)}` : ""}

Candidate places (real, geolocated):
${list || "(none found — use well-known highlights)"}

Return exactly ${req.days} days numbered 1..${req.days}. Each day: a short evocative title and ${PER_DAY[req.pace]}-${PER_DAY[req.pace] + 1} activities using slots morning/afternoon/evening.
Also: a 2-3 sentence overview, bestTimeToVisit, 2-3 areas to stay (with why and a price range), 4-6 local dishes, 5-8 practical tips, and a packing list.`;
}

/** One readable line from a Gemini / JSON / validation error, with API keys hidden. */
function describeAiError(err: unknown): string {
  let msg: string;
  if (err instanceof ZodError) {
    msg = "Model output didn't match the plan format: " + err.issues.slice(0, 3).map((i) => `${i.path.join(".")} ${i.message}`).join("; ");
  } else if (err instanceof SyntaxError) {
    msg = "Model returned invalid JSON: " + err.message;
  } else {
    const e = err as { status?: number; message?: string };
    msg = `${e.status ? e.status + " " : ""}${e.message ?? String(err)}`;
  }
  return msg.replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza…").slice(0, 500);
}

export async function generatePlan(req: PlanRequest): Promise<TripPlan> {
  const key = JSON.stringify(req);
  const hit = cache.get(key);
  if (hit) return hit;

  const geo = await settle(geocode(req.destination), null, "geocode");
  if (!geo) throw new PlanError(`We couldn't find "${req.destination}". Try a city, region or country name.`, 404);

  const [summary, places, weather] = await Promise.all([
    settle(getSummary(geo.wikiTitle ?? geo.name), null, "wiki summary"),
    settle(findPlaces(geo, req.interests), [], "wiki places"),
    settle(getWeather(geo.lat, geo.lon, req.days, req.startDate), null, "weather"),
  ]);

  const { wikiTitle, ...base } = geo;
  const destination: Destination = {
    ...base,
    summary: summary?.summary,
    image: summary?.image,
    url: summary?.url ?? (wikiTitle ? `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle)}` : undefined),
  };

  const fallback = () => buildFallbackPlan(req, destination.name, places, weather, summary?.summary);

  let plan: AiPlan | null = null;
  let source: TripPlan["source"] = "fallback";
  let aiError: string | undefined;

  if (features.ai) {
    try {
      const ai = await generateJson({
        schema: modelPlanSchema,
        system: SYSTEM,
        prompt: buildPrompt(req, { ...destination, summary: summary?.summary }, places, weather ? describeWeather(weather) : null),
      });
      plan = { ...ai, days: normalizeDays(ai, req.days, places.length ? fallback().days : undefined) };
      source = "ai";
    } catch (err) {
      aiError = describeAiError(err);
      console.error("[planner] AI generation failed, using fallback:", aiError);
    }
  }

  if (!plan) {
    if (places.length < 2) {
      throw new PlanError(
        `We couldn't find enough sights for "${destination.name}" from public data. Try a nearby city${features.ai ? "" : ", or add a GEMINI_API_KEY for AI planning"}.`,
        422,
      );
    }
    plan = fallback();
  }

  const result: TripPlan = {
    ...plan,
    days: enrichDays(plan.days, places),
    request: req,
    destination,
    places,
    weather,
    source,
    aiFailed: aiError ? true : undefined,
    generatedAt: new Date().toISOString(),
  };
  // Don't cache a plan where the AI failed: the next request should try the AI again.
  if (aiError) return Object.assign(result, { aiError });
  cache.set(key, result);
  return result;
}
