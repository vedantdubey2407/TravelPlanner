import { describe, expect, it } from "vitest";
import { planRequestSchema } from "./schema";

describe("planRequestSchema", () => {
  it("applies defaults and coerces numbers", () => {
    const r = planRequestSchema.parse({ destination: "  Goa ", days: "4" });
    expect(r).toMatchObject({ destination: "Goa", days: 4, travelers: 2, budget: "moderate", pace: "balanced", currency: "INR", interests: [] });
  });
  it("rejects out-of-range days and unknown interests", () => {
    expect(planRequestSchema.safeParse({ destination: "Goa", days: 30 }).success).toBe(false);
    expect(planRequestSchema.safeParse({ destination: "Goa", days: 2, interests: ["skydiving"] }).success).toBe(false);
  });
  it("treats an empty date as no date", () => {
    expect(planRequestSchema.parse({ destination: "Goa", days: 2, startDate: "" }).startDate).toBeUndefined();
  });
  it("requires a destination", () => {
    expect(planRequestSchema.safeParse({ destination: " ", days: 2 }).success).toBe(false);
  });
});
