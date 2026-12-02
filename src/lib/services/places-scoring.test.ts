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
      p("Hawa Mahal", { image: "x.jpg", views: 90000 }),
      p("Hawa Mahal (palace)", { image: "y.jpg", views: 100 }),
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
      p("Baga Beach", { lat: 15.55, lon: 73.75, views: 5000, image: "x" }),
      p("Calangute Beach", { lat: 15.54, lon: 73.76, views: 5000, image: "x" }),
      p("Anjuna Beach", { lat: 15.58, lon: 73.74, views: 5000, image: "x" }),
    ];
    const isolated = p("Remote Waterfall", { lat: 15.0, lon: 74.3, views: 6000, image: "x" });
    const ranked = rankPlaces([isolated, ...hub], [], 10, 20);
    expect(ranked[ranked.length - 1].title).toBe("Remote Waterfall");
    // without the boost the more-viewed isolated place wins
    expect(rankPlaces([isolated, ...hub])[0].title).toBe("Remote Waterfall");
  });
});
