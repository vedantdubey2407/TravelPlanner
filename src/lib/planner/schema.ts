import { z } from "zod";

/* ---------------------------------------------------------------- */
/*  Request                                                          */
/* ---------------------------------------------------------------- */

export const INTERESTS = [
  "history",
  "culture",
  "food",
  "nature",
  "adventure",
  "beaches",
  "nightlife",
  "shopping",
  "spiritual",
  "art",
] as const;

export const BUDGETS = ["budget", "moderate", "luxury"] as const;
export const PACES = ["relaxed", "balanced", "packed"] as const;
export const CURRENCIES = ["INR", "USD", "EUR"] as const;

export const planRequestSchema = z.object({
  destination: z.string().trim().min(2, "Enter a destination").max(120),
  days: z.coerce.number().int().min(1).max(14),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  travelers: z.coerce.number().int().min(1).max(20).default(2),
  budget: z.enum(BUDGETS).default("moderate"),
  pace: z.enum(PACES).default("balanced"),
  interests: z.array(z.enum(INTERESTS)).max(INTERESTS.length).default([]),
  currency: z.enum(CURRENCIES).default("INR"),
});

export type PlanRequest = z.infer<typeof planRequestSchema>;

/* ---------------------------------------------------------------- */
/*  Data from public sources                                         */
/* ---------------------------------------------------------------- */

export const placeSchema = z.object({
  id: z.string(),
  name: z.string(),
  lat: z.number(),
  lon: z.number(),
  description: z.string().optional(),
  extract: z.string().optional(),
  image: z.string().optional(),
  url: z.string().optional(),
  category: z.string().optional(),
  score: z.number().optional(),
});
export type Place = z.infer<typeof placeSchema>;

export const destinationSchema = z.object({
  name: z.string(),
  displayName: z.string(),
  country: z.string().optional(),
  lat: z.number(),
  lon: z.number(),
  bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(), // [south, north, west, east]
  summary: z.string().optional(),
  image: z.string().optional(),
  url: z.string().optional(),
});
export type Destination = z.infer<typeof destinationSchema>;

export const weatherDaySchema = z.object({
  date: z.string(),
  tMax: z.number(),
  tMin: z.number(),
  precipProb: z.number().nullable(),
  code: z.number(),
});
export const weatherSchema = z.object({
  kind: z.enum(["forecast", "typical"]),
  days: z.array(weatherDaySchema),
});
export type Weather = z.infer<typeof weatherSchema>;

/* ---------------------------------------------------------------- */
/*  Itinerary — what the AI must produce (and the fallback mimics)   */
/* ---------------------------------------------------------------- */

export const SLOTS = ["morning", "afternoon", "evening"] as const;

export const activitySchema = z.object({
  slot: z.enum(SLOTS),
  title: z.string().min(1).max(140),
  description: z.string().max(600),
  placeName: z.string().max(140).optional(),
  durationHours: z.number().min(0).max(12).optional(),
  cost: z.number().min(0).optional(),
  tip: z.string().max(300).optional(),
  // enriched server-side from real data, never from the model
  lat: z.number().optional(),
  lon: z.number().optional(),
  image: z.string().optional(),
  url: z.string().optional(),
});
export type Activity = z.infer<typeof activitySchema>;

export const daySchema = z.object({
  day: z.number().int().min(1),
  title: z.string().max(140),
  activities: z.array(activitySchema).min(1).max(6),
});
export type Day = z.infer<typeof daySchema>;

export const budgetSchema = z.object({
  accommodation: z.number().min(0),
  food: z.number().min(0),
  activities: z.number().min(0),
  transport: z.number().min(0),
});

/** The part of the plan the language model is responsible for. */
export const aiPlanSchema = z.object({
  overview: z.string().max(900),
  bestTimeToVisit: z.string().max(300).optional(),
  days: z.array(daySchema).min(1).max(14),
  budget: budgetSchema,
  stay: z
    .array(z.object({ area: z.string(), why: z.string(), priceRange: z.string().optional() }))
    .max(5)
    .default([]),
  food: z.array(z.object({ dish: z.string(), description: z.string() })).max(8).default([]),
  tips: z.array(z.string()).max(10).default([]),
  packing: z.array(z.string()).max(15).default([]),
});
export type AiPlan = z.infer<typeof aiPlanSchema>;

/** The full plan stored and rendered by the app. */
export const tripPlanSchema = aiPlanSchema.extend({
  request: planRequestSchema,
  destination: destinationSchema,
  places: z.array(placeSchema),
  weather: weatherSchema.nullable(),
  source: z.enum(["ai", "fallback"]),
  /** Set when AI planning was configured but failed and the backup planner was used. */
  aiFailed: z.boolean().optional(),
  generatedAt: z.string(),
});
export type TripPlan = z.infer<typeof tripPlanSchema>;
