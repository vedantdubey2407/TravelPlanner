/** Pure post-processing for model output: fix day numbering and attach real coordinates/photos. */
import type { AiPlan, Day, Place } from "./schema";

export function normalizeName(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\b(the|of|and|sri|shri)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Find the real place an AI-written activity refers to (exact, then containment match). */
export function matchPlace(name: string | undefined, places: Place[]): Place | undefined {
  if (!name) return undefined;
  const n = normalizeName(name);
  if (!n) return undefined;
  const exact = places.find((p) => normalizeName(p.name) === n);
  if (exact) return exact;
  return places.find((p) => {
    const pn = normalizeName(p.name);
    return pn.length > 3 && (n.includes(pn) || pn.includes(n));
  });
}

/** Ensure exactly `days` days numbered 1..N, padding from `filler` if the model came up short. */
export function normalizeDays(plan: AiPlan, days: number, filler?: Day[]): Day[] {
  const out = plan.days.slice(0, days).map((d, i) => ({ ...d, day: i + 1 }));
  for (let i = out.length; i < days; i++) {
    const f = filler?.[i];
    out.push(
      f
        ? { ...f, day: i + 1 }
        : {
            day: i + 1,
            title: "Free day",
            activities: [{ slot: "morning", title: "Explore at your own pace", description: "Revisit a favourite spot or discover a new neighbourhood." }],
          },
    );
  }
  return out;
}

export function enrichDays(days: Day[], places: Place[]): Day[] {
  return days.map((d) => ({
    ...d,
    activities: d.activities.map((a) => {
      if (a.lat != null) return a;
      const p = matchPlace(a.placeName ?? a.title, places);
      return p ? { ...a, placeName: a.placeName ?? p.name, lat: p.lat, lon: p.lon, image: p.image, url: p.url } : a;
    }),
  }));
}
