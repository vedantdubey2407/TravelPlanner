import { describe, expect, it } from "vitest";
import { baseRequest, jaipurPlaces } from "@/tests/fixtures";
import { aiPlanSchema } from "./schema";
import { buildFallbackPlan, estimateBudget, PER_DAY } from "./fallback";

describe("buildFallbackPlan", () => {
  it("produces a schema-valid plan with one entry per day", () => {
    const plan = buildFallbackPlan(baseRequest, "Jaipur", jaipurPlaces, null, "Jaipur is the capital of Rajasthan. It is pink.");
    expect(aiPlanSchema.safeParse(plan).success).toBe(true);
    expect(plan.days.map((d) => d.day)).toEqual([1, 2, 3]);
    for (const d of plan.days) expect(d.activities).toHaveLength(PER_DAY.balanced);
    expect(plan.overview).toContain("capital of Rajasthan");
  });

  it("never repeats a place across the trip", () => {
    const plan = buildFallbackPlan({ ...baseRequest, pace: "packed" }, "Jaipur", jaipurPlaces, null);
    const names = plan.days.flatMap((d) => d.activities.map((a) => a.placeName)).filter(Boolean);
    expect(new Set(names).size).toBe(names.length);
  });

  it("fills empty slots with generic ideas when places run out", () => {
    const plan = buildFallbackPlan({ ...baseRequest, days: 5 }, "Jaipur", jaipurPlaces.slice(0, 4), null);
    expect(plan.days).toHaveLength(5);
    const generic = plan.days.flatMap((d) => d.activities).filter((a) => !a.placeName);
    expect(generic.length).toBeGreaterThan(0);
  });

  it("adds weather-specific tips and packing", () => {
    const weather = { kind: "forecast" as const, days: [{ date: "2026-05-01", tMax: 41, tMin: 28, precipProb: 80, code: 61 }] };
    const plan = buildFallbackPlan({ ...baseRequest, interests: ["beaches"] }, "Goa", jaipurPlaces, weather);
    expect(plan.tips.join(" ")).toMatch(/hot/i);
    expect(plan.tips.join(" ")).toMatch(/rain/i);
    expect(plan.packing.join(" ")).toMatch(/umbrella|rain/i);
    expect(plan.packing.join(" ")).toMatch(/swim/i);
  });
});

describe("estimateBudget", () => {
  it("scales stay by rooms and nights, the rest by people and days", () => {
    const b = estimateBudget({ ...baseRequest, travelers: 3, days: 4 });
    expect(b.accommodation).toBe(2 * 3 * 4000); // 2 rooms × 3 nights
    expect(b.food).toBe(3 * 4 * 1500);
  });
  it("is more expensive for luxury than budget", () => {
    const total = (o: ReturnType<typeof estimateBudget>) => o.accommodation + o.food + o.activities + o.transport;
    expect(total(estimateBudget({ ...baseRequest, budget: "luxury" }))).toBeGreaterThan(total(estimateBudget({ ...baseRequest, budget: "budget" })));
  });
});

describe("firstSentences", () => {
  it("does not split on decimals or initials", async () => {
    const { firstSentences } = await import("./fallback");
    const text = "Jaipur is the capital of Rajasthan. As of 2011 it had 3.1 million people. It is pink.";
    expect(firstSentences(text, 2)).toBe("Jaipur is the capital of Rajasthan. As of 2011 it had 3.1 million people.");
    expect(firstSentences("It was built by B. M. Birla in 1988. It is white.", 1)).toBe("It was built by B. M. Birla in 1988.");
    expect(firstSentences("A fort (12.8 mi) from the city. Open daily.", 1)).toBe("A fort (12.8 mi) from the city.");
  });
});
