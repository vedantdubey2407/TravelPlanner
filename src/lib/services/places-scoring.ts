import { haversineKm } from "../planner/geo";

/**
 * Pure helpers that turn noisy Wikipedia search results into a ranked list of
 * things a traveller actually wants to see. Kept free of I/O so it is unit-tested.
 */

export const CATEGORY_KEYWORDS: Record<string, RegExp> = {
  fort: /\b(fort|fortress|castle|citadel|palace|haveli|mahal)\b/i,
  temple: /\b(temple|mandir|mosque|masjid|dargah|church|cathedral|basilica|gurdwara|gurudwara|monastery|gompa|stupa|shrine|synagogue|ghat)\b/i,
  museum: /\b(museum|gallery|observatory|planetarium|science cent(er|re)|memorial)\b/i,
  monument: /\b(monument|tomb|mausoleum|minar|gate|stepwell|baori|ruins|archaeological|heritage|world heritage|landmark|tower|clock tower|statue|arch)\b/i,
  nature: /\b(park|national park|garden|botanical|lake|waterfall|falls|hill|hills|valley|wildlife|sanctuary|reserve|forest|zoo|aquarium|cave|caves|viewpoint|peak|river ?front|dam)\b/i,
  beach: /\b(beach|bay|island|lagoon|backwater|coast)\b/i,
  market: /\b(market|bazaar|bazar|souk|mall|street food|shopping)\b/i,
};

const REJECT =
  /\b(school|college|university|institute|hospital|clinic|railway station|metro station|bus (station|stand|depot)|airport|constituency|ward|village|neighbou?rhood|suburb|locality|census town|town in|city in|company|bank|corporation|office|ministry|department|road|street|highway|expressway|district|tehsil|taluka?|municipal|police|court|hotel|apartment|residential|cinema|theatre company|disambiguation|list of|stadium|cricket ground|power station|railway line|metro line|newspaper|radio|television|political party|election|assembly|lok sabha|vidhan sabha|tram|bus route|sports club|football club)\b/i;

const INTEREST_CATEGORIES: Record<string, string[]> = {
  history: ["fort", "monument", "museum"],
  culture: ["temple", "museum", "market", "fort"],
  spiritual: ["temple"],
  nature: ["nature"],
  adventure: ["nature"],
  beaches: ["beach"],
  art: ["museum"],
  shopping: ["market"],
  food: ["market"],
  nightlife: ["market"],
};

export type RawWikiPlace = {
  pageid: number;
  title: string;
  description?: string;
  lat: number;
  lon: number;
  image?: string;
  views?: number;
  url?: string;
};

export function categorize(text: string): string | undefined {
  for (const [cat, re] of Object.entries(CATEGORY_KEYWORDS)) if (re.test(text)) return cat;
  return undefined;
}

export function isRejected(p: Pick<RawWikiPlace, "title" | "description">) {
  const text = `${p.title} ${p.description ?? ""}`;
  // A clear attraction keyword in the title overrides weak negative words in the description.
  if (categorize(p.title)) return REJECT.test(p.title);
  return REJECT.test(text);
}

export function scorePlace(p: RawWikiPlace, interests: string[] = []) {
  const category = categorize(`${p.title} ${p.description ?? ""}`);
  let score = 0;
  if (category) score += 4;
  if (p.image) score += 2;
  if (p.description) score += 0.5;
  score += Math.log10((p.views ?? 0) + 1) * 1.5;
  const boosted = interests.flatMap((i) => INTEREST_CATEGORIES[i] ?? []);
  if (category && boosted.includes(category)) score += 3;
  return { category, score };
}

/** Search phrases that surface the kind of places each interest is about. */
export const INTEREST_SEARCH: Record<string, string> = {
  beaches: "beach",
  nature: "waterfall OR lake OR national park OR hill",
  adventure: "trek OR waterfall OR hill OR peak",
  spiritual: "temple OR church OR mosque OR monastery",
  history: "fort OR palace OR monument OR ruins",
  art: "museum OR gallery",
  shopping: "market OR bazaar",
  food: "market OR street food",
  culture: "museum OR temple OR market",
};

/**
 * Filter, score, de-duplicate and rank raw Wikipedia places.
 * `densityKm` (for large regions) boosts places with many other sights nearby, so a
 * state-level plan concentrates on its tourist hubs instead of scattering across it.
 */
export function rankPlaces(raw: RawWikiPlace[], interests: string[] = [], limit = 40, densityKm?: number) {
  const seen = new Set<string>();
  const kept = raw.filter((p) => !isRejected(p));
  return kept
    .map((p) => {
      const base = scorePlace(p, interests);
      if (!densityKm) return { ...p, ...base };
      const neighbours = kept.filter((q) => q !== p && haversineKm(p, q) <= densityKm).length;
      return { ...p, ...base, score: base.score + Math.log2(neighbours + 1) * 1.5 };
    })
    .filter((p) => p.category || (p.views ?? 0) > 3000) // keep unknowns only if popular
    .sort((a, b) => b.score - a.score)
    .filter((p) => {
      const key = p.title.toLowerCase().replace(/\s*\(.*\)$/, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}
