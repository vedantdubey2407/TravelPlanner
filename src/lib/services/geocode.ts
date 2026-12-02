import "server-only";
import { fetchJson } from "../http";
import type { Destination } from "../planner/schema";

type NominatimResult = {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  boundingbox?: [string, string, string, string];
  address?: { country?: string };
  extratags?: Record<string, string>;
};

/**
 * Resolve free text ("Jaipur", "Kerala", "Paris") to coordinates using
 * OpenStreetMap Nominatim. Returns null when nothing matches.
 */
export async function geocode(query: string): Promise<(Destination & { wikiTitle?: string }) | null> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    q: query,
    format: "jsonv2",
    limit: "1",
    addressdetails: "1",
    extratags: "1",
    "accept-language": "en",
  }).toString();

  const [hit] = await fetchJson<NominatimResult[]>(url.toString(), { timeoutMs: 8000 });
  if (!hit) return null;

  const wiki = hit.extratags?.wikipedia;
  const wikiTitle = wiki?.startsWith("en:") ? wiki.slice(3) : undefined;

  return {
    name: hit.name || query,
    displayName: hit.display_name,
    country: hit.address?.country,
    lat: Number(hit.lat),
    lon: Number(hit.lon),
    bbox: hit.boundingbox ? (hit.boundingbox.map(Number) as [number, number, number, number]) : undefined,
    wikiTitle,
  };
}

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: { name?: string; state?: string; country?: string; type?: string; osm_value?: string };
};

export type Suggestion = { label: string; name: string; detail: string; lat: number; lon: number };

/** Type-ahead suggestions via Photon (Nominatim's policy forbids autocomplete usage). */
export async function suggestPlaces(q: string): Promise<Suggestion[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "6");
  url.searchParams.set("lang", "en");
  for (const layer of ["city", "state", "county", "district", "locality", "country"]) {
    url.searchParams.append("layer", layer);
  }
  const data = await fetchJson<{ features: PhotonFeature[] }>(url.toString(), { timeoutMs: 4000 });

  const seen = new Set<string>();
  const out: Suggestion[] = [];
  for (const f of data.features ?? []) {
    const p = f.properties;
    if (!p.name) continue;
    const detail = [p.state !== p.name ? p.state : undefined, p.country !== p.name ? p.country : undefined]
      .filter(Boolean)
      .join(", ");
    const label = detail ? `${p.name}, ${detail}` : p.name;
    if (seen.has(label)) continue;
    seen.add(label);
    out.push({ label, name: p.name, detail, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] });
  }
  return out;
}
