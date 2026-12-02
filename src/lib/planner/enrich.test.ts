import { describe, expect, it } from "vitest";
import { jaipurPlaces } from "@/tests/fixtures";
import { enrichDays, matchPlace, normalizeDays, normalizeName } from "./enrich";
import type { AiPlan } from "./schema";

describe("matchPlace", () => {
  it("matches exact names ignoring case and punctuation", () => {
    expect(matchPlace("hawa mahal", jaipurPlaces)?.id).toBe("1");
    expect(matchPlace("Amer Fort (Amber)", jaipurPlaces)?.id).toBe("5");
  });
  it("matches by containment", () => {
    expect(matchPlace("Sunrise at Nahargarh Fort", jaipurPlaces)?.id).toBe("8");
  });
  it("returns undefined for unknown places", () => {
    expect(matchPlace("Eiffel Tower", jaipurPlaces)).toBeUndefined();
    expect(matchPlace(undefined, jaipurPlaces)).toBeUndefined();
  });
  it("normalises diacritics and filler words", () => {
    expect(normalizeName("The Café of Sri Ganesh")).toBe("cafe ganesh");
  });
});

const aiPlan = (n: number): AiPlan => ({
  overview: "x",
  days: Array.from({ length: n }, (_, i) => ({
    day: i + 7,
    title: `D${i}`,
    activities: [{ slot: "morning", title: "Hawa Mahal visit", description: "", placeName: "Hawa Mahal" }],
  })),
  budget: { accommodation: 0, food: 0, activities: 0, transport: 0 },
  stay: [],
  food: [],
  tips: [],
  packing: [],
});

describe("normalizeDays", () => {
  it("renumbers days from 1 and truncates extras", () => {
    const days = normalizeDays(aiPlan(5), 3);
    expect(days.map((d) => d.day)).toEqual([1, 2, 3]);
  });
  it("pads missing days", () => {
    const days = normalizeDays(aiPlan(1), 3);
    expect(days).toHaveLength(3);
    expect(days[2].day).toBe(3);
  });
});

describe("enrichDays", () => {
  it("attaches coordinates and images from real places", () => {
    const [d] = enrichDays(aiPlan(1).days, jaipurPlaces);
    expect(d.activities[0]).toMatchObject({ lat: 26.9239, lon: 75.8267, image: "a.jpg" });
  });
});
