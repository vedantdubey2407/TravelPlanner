/**
 * Deterministic planner used when no AI key is configured (or the AI fails).
 * Builds a sensible itinerary from real, geolocated places: clusters them by area
 * so each day stays in one part of town, orders stops by walking distance and
 * estimates a budget from per-tier daily rates. Pure — no I/O — and unit-tested.
 */
import { clusterIntoDays, compactDays, spreadKm } from "./geo";
import type { Activity, AiPlan, Day, Place, PlanRequest, Weather } from "./schema";

type Rates = { stay: number; food: number; activities: number; transport: number };

/** Daily rates: stay is per room-night, the rest per person per day. */
export const RATES: Record<PlanRequest["currency"], Record<PlanRequest["budget"], Rates>> = {
  INR: {
    budget: { stay: 1500, food: 700, activities: 300, transport: 300 },
    moderate: { stay: 4000, food: 1500, activities: 800, transport: 800 },
    luxury: { stay: 14000, food: 4500, activities: 2500, transport: 2500 },
  },
  USD: {
    budget: { stay: 45, food: 25, activities: 15, transport: 10 },
    moderate: { stay: 130, food: 60, activities: 40, transport: 25 },
    luxury: { stay: 380, food: 160, activities: 110, transport: 80 },
  },
  EUR: {
    budget: { stay: 40, food: 25, activities: 15, transport: 10 },
    moderate: { stay: 120, food: 55, activities: 35, transport: 22 },
    luxury: { stay: 350, food: 150, activities: 100, transport: 75 },
  },
};

export const PER_DAY: Record<PlanRequest["pace"], number> = { relaxed: 2, balanced: 3, packed: 4 };

const SLOT_PATTERN: Record<number, Activity["slot"][]> = {
  2: ["morning", "afternoon"],
  3: ["morning", "afternoon", "evening"],
  4: ["morning", "morning", "afternoon", "evening"],
};

const PAID = new Set(["fort", "museum", "monument"]);

export function estimateBudget(req: PlanRequest) {
  const r = RATES[req.currency][req.budget];
  const rooms = Math.ceil(req.travelers / 2);
  const nights = Math.max(1, req.days - 1);
  return {
    accommodation: rooms * nights * r.stay,
    food: req.travelers * req.days * r.food,
    activities: req.travelers * req.days * r.activities,
    transport: req.travelers * req.days * r.transport,
  };
}

/**
 * First `n` sentences. Splits only on ". " followed by a capital letter, and never after a
 * single initial ("B. M. Birla") — so decimals like "3.1 million" and abbreviations survive.
 */
export function firstSentences(text: string | undefined, n = 2) {
  if (!text) return "";
  const parts = text.trim().split(/(?<=(?<!\b[A-Z])[.!?])\s+(?=["'(\[]?[A-Z])/);
  return parts.slice(0, n).join(" ").trim();
}

function activityFromPlace(p: Place, slot: Activity["slot"], req: PlanRequest, perDay: number): Activity {
  const r = RATES[req.currency][req.budget];
  const paid = p.category ? PAID.has(p.category) : false;
  return {
    slot,
    title: p.name,
    description: firstSentences(p.extract) || p.description || `One of the notable sights of the area.`,
    placeName: p.name,
    durationHours: slot === "evening" ? 2 : p.category === "museum" || p.category === "fort" ? 2.5 : 1.5,
    cost: paid ? Math.round(r.activities / Math.max(1, perDay - 1)) : 0,
    lat: p.lat,
    lon: p.lon,
    image: p.image,
    url: p.url,
    tip:
      p.category === "temple"
        ? "Dress modestly and be ready to remove footwear."
        : p.category === "fort" || p.category === "monument"
          ? "Go early to beat crowds and midday heat."
          : undefined,
  };
}

const EVENING_IDEAS = [
  { title: "Evening at a local market", description: "Wander the busiest local market, try street snacks and pick up souvenirs." },
  { title: "Dinner at a well-reviewed local restaurant", description: "Sample the regional speciality dishes — ask staff for what the area is known for." },
  { title: "Sunset stroll", description: "Find a viewpoint, promenade or old quarter for golden hour, then dinner nearby." },
  { title: "Cultural performance", description: "Look for a folk music, dance or light-and-sound show — many run in the evenings." },
];

export function buildFallbackPlan(
  req: PlanRequest,
  destinationName: string,
  places: Place[],
  weather: Weather | null,
  summary?: string,
): AiPlan {
  const perDay = PER_DAY[req.pace];
  const slots = SLOT_PATTERN[perDay];
  // Evenings use generic ideas if we run short, so we need at most `perDay` places per day.
  const top = places.slice(0, req.days * perDay);
  // In a big region the best places can be far apart; build each day around one area instead.
  const groups = spreadKm(top) > 60 ? compactDays(places, req.days, perDay, 40) : clusterIntoDays(top, req.days, perDay);
  const pool = groups.flat();

  const days: Day[] = groups.map((group, i) => {
    const activities: Activity[] = slots.map((slot, j) => {
      const place = group[j];
      if (place) return activityFromPlace(place, slot, req, perDay);
      const idea = EVENING_IDEAS[(i + j) % EVENING_IDEAS.length];
      return { slot, ...idea, durationHours: 2, cost: 0 };
    });
    const anchor = group[0]?.name;
    return {
      day: i + 1,
      title: i === 0 ? `Arrival & ${anchor ?? destinationName}` : anchor ? `${anchor} and around` : `Free day in ${destinationName}`,
      activities,
    };
  });

  const hot = weather?.days.some((d) => d.tMax >= 33);
  const cold = weather?.days.some((d) => d.tMin <= 8);
  const wet = weather?.days.some((d) => (d.precipProb ?? 0) >= 50);

  const tips = [
    "Book entry tickets online where possible — queues at popular sights can be long.",
    "Keep small cash for auto-rickshaws, street food and temple donations.",
    "Group sights by area (as this plan does) to cut travel time.",
    hot && "It will be hot — plan outdoor sights for early morning and late afternoon.",
    wet && "Rain is likely on some days — keep a museum or indoor option in reserve.",
    cold && "Nights get cold — carry a warm layer.",
  ].filter(Boolean) as string[];

  const packing = [
    "Comfortable walking shoes",
    "Reusable water bottle",
    "Power bank & universal adapter",
    "Copies of ID / tickets",
    hot ? "Sunscreen, hat and sunglasses" : "Light jacket",
    wet ? "Compact umbrella or rain jacket" : undefined,
    cold ? "Warm layers" : undefined,
    req.interests.includes("beaches") ? "Swimwear & quick-dry towel" : undefined,
    req.interests.includes("spiritual") ? "Clothes covering shoulders & knees" : undefined,
    req.interests.includes("adventure") ? "Sturdy trekking shoes" : undefined,
  ].filter(Boolean) as string[];

  const intro = firstSentences(summary, 2);
  return {
    overview: `${intro ? intro + " " : ""}This ${req.days}-day ${req.pace} plan groups ${pool.length} highlights by area so you spend more time exploring and less time in traffic.`.trim(),
    days,
    budget: estimateBudget(req),
    stay: [],
    food: [],
    tips,
    packing,
  };
}
