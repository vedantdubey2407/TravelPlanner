export type LatLon = { lat: number; lon: number };

const R = 6371; // km

/** Great-circle distance in kilometres. */
export function haversineKm(a: LatLon, b: LatLon) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Diagonal of a [south, north, west, east] bounding box in km. */
export function bboxDiagonalKm(bbox: [number, number, number, number]) {
  const [s, n, w, e] = bbox;
  return haversineKm({ lat: s, lon: w }, { lat: n, lon: e });
}

/** Greedy nearest-neighbour ordering starting from `start` — a cheap, decent route. */
export function orderByNearest<T extends LatLon>(points: T[], start?: LatLon): T[] {
  if (points.length <= 2) return [...points];
  const remaining = [...points];
  const route: T[] = [];
  let current: LatLon = start ?? remaining[0];
  while (remaining.length) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current, remaining[i]);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    const [next] = remaining.splice(best, 1);
    route.push(next);
    current = next;
  }
  return route;
}

/**
 * Split points into `k` geographically coherent groups of near-equal size so each
 * day stays in one part of town. Uses k-means++-style seeding then balanced assignment.
 */
export function clusterIntoDays<T extends LatLon>(points: T[], k: number, perDay: number): T[][] {
  if (k <= 0) return [];
  if (points.length === 0) return Array.from({ length: k }, () => []);
  if (k === 1) return [orderByNearest(points.slice(0, perDay))];

  // Seed centroids: first point, then repeatedly the point farthest from all seeds.
  const seeds: LatLon[] = [points[0]];
  while (seeds.length < Math.min(k, points.length)) {
    let far = points[0];
    let farD = -1;
    for (const p of points) {
      const d = Math.min(...seeds.map((s) => haversineKm(s, p)));
      if (d > farD) {
        farD = d;
        far = p;
      }
    }
    seeds.push(far);
  }

  // Balanced assignment: each group takes its nearest unclaimed points, round-robin.
  const groups: T[][] = seeds.map(() => []);
  const unclaimed = new Set(points.map((_, i) => i));
  let progress = true;
  while (unclaimed.size && progress) {
    progress = false;
    for (let g = 0; g < groups.length; g++) {
      if (groups[g].length >= perDay || !unclaimed.size) continue;
      let best = -1;
      let bestD = Infinity;
      for (const i of unclaimed) {
        const d = haversineKm(seeds[g], points[i]);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      if (best >= 0) {
        groups[g].push(points[best]);
        unclaimed.delete(best);
        progress = true;
      }
    }
  }

  // If there were fewer distinct seeds than days, pad with empty days.
  while (groups.length < k) groups.push([]);
  return groups.map((g) => orderByNearest(g));
}

/**
 * Plan days for a big region so every day stays local: repeatedly take the best remaining
 * place as a base and give it as many whole days as the good places within `radiusKm`
 * can fill. Input must be sorted best-first. Returns one array of places per day.
 */
export function compactDays<T extends LatLon>(places: T[], days: number, perDay: number, radiusKm = 40): T[][] {
  const remaining = [...places];
  const out: T[][] = [];
  while (out.length < days && remaining.length) {
    const base = remaining[0];
    const near = remaining.filter((p) => haversineKm(base, p) <= radiusKm);
    const k = Math.min(days - out.length, Math.floor(near.length / perDay));
    if (k > 0) {
      const picked = near.slice(0, k * perDay);
      out.push(...clusterIntoDays(picked, k, perDay).filter((d) => d.length));
      for (const p of picked) remaining.splice(remaining.indexOf(p), 1);
    } else {
      remaining.shift(); // isolated place: skip it as a base
    }
  }
  // Not enough compact areas: fill the remaining days with the best leftovers, nearest-first.
  const used = new Set(out.flat());
  const leftovers = places.filter((p) => !used.has(p));
  while (out.length < days) out.push(orderByNearest(leftovers.splice(0, perDay)));
  return out;
}

/** Largest distance between any two points, in km. */
export function spreadKm(points: LatLon[]) {
  let m = 0;
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) m = Math.max(m, haversineKm(points[i], points[j]));
  return m;
}
