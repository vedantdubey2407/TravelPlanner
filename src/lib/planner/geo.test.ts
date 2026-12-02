import { describe, expect, it } from "vitest";
import { jaipurPlaces } from "@/tests/fixtures";
import { bboxDiagonalKm, clusterIntoDays, haversineKm, orderByNearest } from "./geo";

describe("haversineKm", () => {
  it("is zero for the same point", () => {
    expect(haversineKm({ lat: 10, lon: 10 }, { lat: 10, lon: 10 })).toBe(0);
  });
  it("matches a known distance (Delhi → Mumbai ≈ 1150 km)", () => {
    const d = haversineKm({ lat: 28.6139, lon: 77.209 }, { lat: 19.076, lon: 72.8777 });
    expect(d).toBeGreaterThan(1130);
    expect(d).toBeLessThan(1170);
  });
  it("computes bbox diagonals", () => {
    expect(bboxDiagonalKm([26.8, 27.0, 75.7, 75.9])).toBeGreaterThan(20);
  });
});

describe("orderByNearest", () => {
  it("visits every point exactly once", () => {
    const route = orderByNearest(jaipurPlaces);
    expect(route).toHaveLength(jaipurPlaces.length);
    expect(new Set(route.map((p) => p.id)).size).toBe(jaipurPlaces.length);
  });
  it("produces a shorter path than the input order for scattered points", () => {
    const length = (ps: typeof jaipurPlaces) => ps.slice(1).reduce((s, p, i) => s + haversineKm(ps[i], p), 0);
    const shuffled = [jaipurPlaces[0], jaipurPlaces[4], jaipurPlaces[1], jaipurPlaces[5], jaipurPlaces[2], jaipurPlaces[6]];
    expect(length(orderByNearest(shuffled))).toBeLessThan(length(shuffled));
  });
});

describe("clusterIntoDays", () => {
  it("returns k groups, each within the per-day cap", () => {
    const groups = clusterIntoDays(jaipurPlaces, 3, 3);
    expect(groups).toHaveLength(3);
    for (const g of groups) expect(g.length).toBeLessThanOrEqual(3);
    expect(groups.flat().length).toBe(9);
  });
  it("keeps the Amer cluster together on one day", () => {
    const amer = new Set(["5", "6", "7"]);
    const groups = clusterIntoDays(jaipurPlaces.slice(0, 9), 3, 3);
    const containing = groups.filter((g) => g.some((p) => amer.has(p.id)));
    expect(containing).toHaveLength(1);
  });
  it("pads with empty days when there are too few places", () => {
    const groups = clusterIntoDays(jaipurPlaces.slice(0, 2), 4, 3);
    expect(groups).toHaveLength(4);
    expect(groups.flat()).toHaveLength(2);
  });
  it("handles no places", () => {
    expect(clusterIntoDays([], 2, 3)).toEqual([[], []]);
  });
});

describe("compactDays", () => {
  const P = (id: string, lat: number, lon: number) => ({ id, lat, lon });
  // Kerala-like: best places alternate between areas ~150-350 km apart
  const scattered = [
    P("north-1", 11.6, 76.1), P("south-1", 8.5, 76.95), P("central-1", 9.95, 76.25),
    P("north-2", 11.65, 76.05), P("central-2", 9.97, 76.28), P("north-3", 11.55, 76.15),
    P("central-3", 9.9, 76.3), P("south-2", 8.4, 77.0), P("central-4", 9.6, 76.35),
  ];
  it("keeps every day inside one area", async () => {
    const { compactDays, spreadKm } = await import("./geo");
    const days = compactDays(scattered, 2, 3, 40);
    expect(days).toHaveLength(2);
    for (const d of days) {
      expect(d).toHaveLength(3);
      expect(spreadKm(d)).toBeLessThan(80);
    }
    expect(days[0].map((p) => p.id).sort()).toEqual(["north-1", "north-2", "north-3"]);
  });
  it("still returns every day when places are isolated", async () => {
    const { compactDays } = await import("./geo");
    const far = [P("a", 8, 76), P("b", 10, 76), P("c", 12, 76)];
    const days = compactDays(far, 1, 3, 40);
    expect(days).toHaveLength(1);
    expect(days[0]).toHaveLength(3);
  });
});
