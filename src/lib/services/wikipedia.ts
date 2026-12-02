import "server-only";
import { fetchJson, settle } from "../http";
import type { Destination, Place } from "../planner/schema";
import { bboxDiagonalKm } from "../planner/geo";
import { INTEREST_SEARCH, mergeDuplicates, pickHubs, rankPlaces, type RawWikiPlace } from "./places-scoring";

const API = "https://en.wikipedia.org/w/api.php";

type WikiPage = {
  pageid: number;
  title: string;
  description?: string;
  coordinates?: { lat: number; lon: number }[];
  thumbnail?: { source: string };
  fullurl?: string;
  pageviews?: Record<string, number | null>;
  pageprops?: { disambiguation?: string };
  extract?: string;
  length?: number;
};

type QueryResponse = { query?: { pages?: WikiPage[] }; continue?: Record<string, string> };

const COMMON_PROPS = {
  action: "query",
  format: "json",
  formatversion: "2",
  prop: "coordinates|pageimages|description|info|pageviews|pageprops",
  piprop: "thumbnail",
  pithumbsize: "640",
  inprop: "url",
  ppprop: "disambiguation",
  pvipdays: "30",
  colimit: "max",
  origin: "*",
};

function toRaw(pages: WikiPage[] = []): RawWikiPlace[] {
  return pages
    .filter((p) => p.coordinates?.length && !p.pageprops?.disambiguation)
    .map((p) => ({
      pageid: p.pageid,
      title: p.title,
      description: p.description,
      lat: p.coordinates![0].lat,
      lon: p.coordinates![0].lon,
      image: p.thumbnail?.source,
      url: p.fullurl,
      views: Object.values(p.pageviews ?? {}).reduce<number>((s, v) => s + (v ?? 0), 0),
      length: p.length,
    }));
}

/**
 * Places the destination's own Wikipedia article links to. This is the strongest
 * "is it famous?" signal we have: the Paris article links the Louvre and Eiffel Tower,
 * not the side streets nearest the city centre.
 */
async function linkedPlaces(title: string): Promise<RawWikiPlace[]> {
  const out: RawWikiPlace[] = [];
  let cont: Record<string, string> = {};
  for (let i = 0; i < 4; i++) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      generator: "links",
      titles: title,
      gpllimit: "max",
      gplnamespace: "0",
      prop: "coordinates|description|info|pageprops",
      ppprop: "disambiguation",
      colimit: "max",
      origin: "*",
      ...cont,
    });
    const data = await fetchJson<QueryResponse>(`${API}?${params}`, { timeoutMs: 10000 });
    out.push(...toRaw(data.query?.pages).map((p) => ({ ...p, linked: true })));
    if (!data.continue) break;
    cont = data.continue;
  }
  return out;
}

async function geosearch(lat: number, lon: number, radius = 10000): Promise<RawWikiPlace[]> {
  const params = new URLSearchParams({
    ...COMMON_PROPS,
    generator: "geosearch",
    ggscoord: `${lat}|${lon}`,
    ggsradius: String(radius),
    ggslimit: "80",
  });
  const data = await fetchJson<QueryResponse>(`${API}?${params}`);
  return toRaw(data.query?.pages);
}

async function textSearch(query: string): Promise<RawWikiPlace[]> {
  const params = new URLSearchParams({
    ...COMMON_PROPS,
    generator: "search",
    gsrsearch: query,
    gsrlimit: "50",
    gsrnamespace: "0",
  });
  const data = await fetchJson<QueryResponse>(`${API}?${params}`);
  return toRaw(data.query?.pages);
}

function insideBbox(p: RawWikiPlace, bbox: [number, number, number, number], marginDeg = 0.1) {
  const [s, n, w, e] = bbox;
  return p.lat >= s - marginDeg && p.lat <= n + marginDeg && p.lon >= w - marginDeg && p.lon <= e + marginDeg;
}

/**
 * Find notable, photogenic places for a destination.
 *  - Cities: Wikipedia geosearch around the centre (+ a keyword search).
 *  - Large regions (states, countries): keyword search constrained to the bounding box,
 *    because a 10 km radius around a state's centroid is meaningless.
 */
export async function findPlaces(dest: Destination & { wikiTitle?: string }, interests: string[] = []): Promise<Place[]> {
  const big = dest.bbox ? bboxDiagonalKm(dest.bbox) > 60 : false;
  const keywords = "fort OR palace OR temple OR museum OR lake OR park OR beach OR monument OR market";
  const inside = (list: RawWikiPlace[]) => (dest.bbox ? list.filter((p) => insideBbox(p, dest.bbox!, big ? 0.1 : 0.05)) : list);

  const interestQueries = interests
    .map((i) => ({ q: INTEREST_SEARCH[i], hint: i === "beaches" ? "beach" : undefined }))
    .filter((x, i, a): x is { q: string; hint: string | undefined } => !!x.q && a.findIndex((y) => y.q === x.q) === i)
    .slice(0, 3)
    .map(({ q, hint }) => settle(textSearch(`${dest.name} ${q}`), [], "wiki interest search").then((ps) => ps.map((p) => ({ ...p, hint }))));

  const batches = await Promise.all([
    settle(linkedPlaces(dest.wikiTitle ?? dest.name), [], "wiki links"),
    big ? Promise.resolve([]) : settle(geosearch(dest.lat, dest.lon), [], "wiki geosearch"),
    settle(textSearch(`${dest.name} ${keywords}`), [], "wiki search"),
    big ? settle(textSearch(`tourist attractions in ${dest.name}`), [], "wiki search") : Promise.resolve([]),
    ...interestQueries,
  ]);
  let raw = inside(batches.flat());

  // Regions (states, countries): Wikipedia's location search only covers ~10 km, so search
  // around the region's main hubs — its most-read towns — instead of its empty centroid.
  if (big) {
    const hubs = pickHubs(raw, 3, 25);
    const local = await Promise.all(hubs.map((h) => settle(geosearch(h.lat, h.lon), [], "wiki hub geosearch")));
    raw = [...raw, ...inside(local.flat())];
  }

  // Drop the destination's own article ("Goa", "Jaipur") — it's the place itself, not a sight in it.
  const self = new Set([dest.name.toLowerCase(), dest.wikiTitle?.toLowerCase()].filter(Boolean));
  raw = mergeDuplicates(raw.filter((p) => !self.has(p.title.toLowerCase())));

  const ranked = rankPlaces(raw, interests, 40, big ? 20 : undefined);
  const details = await settle(getDetails(ranked.slice(0, 40).map((p) => p.title)), {}, "wiki details");

  const suffix = new RegExp(`,\\s*${dest.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  return ranked.map((p) => ({
    id: String(p.pageid),
    name: p.title.replace(/\s*\([^)]*\)$/, "").replace(suffix, ""),
    lat: p.lat,
    lon: p.lon,
    description: p.description,
    extract: details[p.title]?.extract,
    image: p.image ?? details[p.title]?.image,
    url: p.url ?? details[p.title]?.url ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
    category: p.category,
    score: Math.round(p.score * 10) / 10,
  }));
}

/** Intro text, photo and URL for up to N titles (the API caps extracts at 20 per call). */
async function getDetails(titles: string[]): Promise<Record<string, { extract?: string; image?: string; url?: string }>> {
  const out: Record<string, { extract?: string; image?: string; url?: string }> = {};
  const batches = [];
  for (let i = 0; i < titles.length; i += 20) batches.push(titles.slice(i, i + 20));
  await Promise.all(
    batches.map(async (batch) => {
      const params = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        prop: "extracts|pageimages|info",
        exintro: "1",
        explaintext: "1",
        exsentences: "4",
        exlimit: "20",
        piprop: "thumbnail",
        pithumbsize: "640",
        pilimit: "20",
        inprop: "url",
        titles: batch.join("|"),
        redirects: "1",
        origin: "*",
      });
      const data = await fetchJson<QueryResponse>(`${API}?${params}`);
      for (const p of data.query?.pages ?? []) {
        out[p.title] = { extract: p.extract?.trim(), image: p.thumbnail?.source, url: p.fullurl };
      }
    }),
  );
  return out;
}

type Summary = {
  type?: string;
  title: string;
  extract?: string;
  thumbnail?: { source: string };
  originalimage?: { source: string };
  content_urls?: { desktop?: { page?: string } };
};

/** Lead paragraph + hero image for a destination. */
export async function getSummary(title: string) {
  const s = await fetchJson<Summary>(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`,
  );
  if (s.type === "disambiguation") return null;
  return {
    summary: s.extract,
    image: s.originalimage?.source ?? s.thumbnail?.source,
    url: s.content_urls?.desktop?.page,
  };
}
