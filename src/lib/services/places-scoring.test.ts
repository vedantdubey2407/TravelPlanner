import { describe, expect, it } from "vitest";
import { categorize, isRejected, rankPlaces, type RawWikiPlace } from "./places-scoring";

const p = (title: string, extra: Partial<RawWikiPlace> = {}): RawWikiPlace => ({ pageid: Math.random(), title, lat: 0, lon: 0, ...extra });

describe("places scoring", () => {
  it("categorises attractions", () => {
    expect(categorize("Amber Fort")).toBe("fort");
    expect(categorize("Calangute Beach")).toBe("beach");
    expect(categorize("Birla Mandir")).toBe("temple");
  });
  it("rejects non-touristic articles", () => {
    expect(isRejected(p("Jaipur Junction railway station"))).toBe(true);
    expect(isRejected(p("St. Xavier's School, Jaipur"))).toBe(true);
    expect(isRejected(p("Malviya Nagar", { description: "neighbourhood in Jaipur" }))).toBe(true);
    expect(isRejected(p("Hawa Mahal", { description: "palace in Jaipur, India" }))).toBe(false);
  });
  it("ranks popular attractions with images above obscure ones and de-duplicates", () => {
    const ranked = rankPlaces([
      p("Obscure Temple"),
      p("Hawa Mahal", { image: "x.jpg", length: 60000, linked: true }),
      p("Hawa Mahal (palace)", { image: "y.jpg", length: 2000 }),
      p("Some Office Building", { views: 99999 }),
    ]);
    expect(ranked[0].title).toBe("Hawa Mahal");
    expect(ranked.filter((r) => r.title.startsWith("Hawa Mahal"))).toHaveLength(1);
    expect(ranked.find((r) => r.title.includes("Office"))).toBeUndefined();
  });
  it("boosts places matching interests", () => {
    const ranked = rankPlaces([p("Baga Beach"), p("City Museum")], ["beaches"]);
    expect(ranked[0].title).toBe("Baga Beach");
  });
});

describe("density boost for regions", () => {
  it("prefers places in a hub over isolated ones of similar quality", () => {
    const hub = [
      p("Baga Beach", { lat: 15.55, lon: 73.75, length: 40000, image: "x" }),
      p("Calangute Beach", { lat: 15.54, lon: 73.76, length: 40000, image: "x" }),
      p("Anjuna Beach", { lat: 15.58, lon: 73.74, length: 40000, image: "x" }),
    ];
    const isolated = p("Remote Waterfall", { lat: 15.0, lon: 74.3, length: 60000, image: "x" });
    const ranked = rankPlaces([isolated, ...hub], [], 10, 20);
    expect(ranked[ranked.length - 1].title).toBe("Remote Waterfall");
    // without the boost the longer (more notable) isolated article wins
    expect(rankPlaces([isolated, ...hub])[0].title).toBe("Remote Waterfall");
  });
});

describe("regions", () => {
  it("keeps beach towns found through a beach search", () => {
    const anjuna = p("Anjuna", { description: "Town in Goa, India", hint: "beach" });
    expect(isRejected(anjuna)).toBe(false);
    expect(isRejected({ ...anjuna, hint: undefined })).toBe(true);
    expect(rankPlaces([anjuna])[0].category).toBe("beach");
  });
  it("picks well-separated, popular hubs", async () => {
    const { pickHubs } = await import("./places-scoring");
    const hubs = pickHubs([
      p("Panaji", { lat: 15.49, lon: 73.82, views: 9000 }),
      p("Old Goa", { lat: 15.5, lon: 73.91, views: 8000 }), // 10 km from Panaji → skipped
      p("Margao", { lat: 15.27, lon: 73.96, views: 7000 }),
      p("Canacona", { lat: 15.0, lon: 74.04, views: 100 }),
    ], 3, 25);
    expect(hubs.map((h) => h.title)).toEqual(["Panaji", "Margao", "Canacona"]);
  });
});

describe("events are not places", () => {
  it("rejects historical events and disasters", () => {
    expect(isRejected(p("Epidemics in Chorão Island", { description: "Disease outbreak in Goa, India", hint: "beach" }))).toBe(true);
    expect(isRejected(p("Battle of Goa (1638)", { description: "1638 naval battle" }))).toBe(true);
    expect(isRejected(p("Fort Aguada", { description: "Historic site in Goa, India" }))).toBe(false);
  });
});

describe("mergeDuplicates", () => {
  it("combines signals from different searches", async () => {
    const { mergeDuplicates } = await import("./places-scoring");
    const merged = mergeDuplicates([
      { pageid: 1, title: "Eiffel Tower", lat: 48.85, lon: 2.29, linked: true, length: 98000 },
      { pageid: 1, title: "Eiffel Tower", lat: 48.85, lon: 2.29, image: "x.jpg", views: 500 },
      { pageid: 2, title: "Louvre", lat: 48.86, lon: 2.33 },
    ]);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({ linked: true, length: 98000, image: "x.jpg", views: 500 });
  });
});
