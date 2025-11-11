// /lib/nlp/ner.ts

export async function extractDestination(message: string): Promise<string | null> {
  if (!message) return null;

  const query = message.trim();

  // 1) Try OpenTripMap Search API
  try {
    const url = `https://api.opentripmap.com/0.1/en/places/geoname?name=${encodeURIComponent(query)}&apikey=${process.env.OPENTRIPMAP_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data?.name) {
      globalThis.lastRememberedDestination = data.name;
      return data.name;
    }
  } catch {}

  // 2) Google Places Text Search
  try {
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${process.env.GOOGLE_PLACES_API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data?.results?.[0]?.name) {
      const name = data.results[0].name;
      globalThis.lastRememberedDestination = name;
      return name;
    }
  } catch {}

  // 3) Wikidata Fallback
  try {
    const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=en&format=json`;
    const res = await fetch(url);
    const data = await res.json();

    if (data?.search?.[0]?.label) {
      globalThis.lastRememberedDestination = data.search[0].label;
      return data.search[0].label;
    }
  } catch {}

  // 4) Context Memory (for "there", "that place")
  if (
    globalThis.lastRememberedDestination &&
    /\bthere\b|\bthat place\b|\bthat city\b/i.test(query)
  ) {
    return globalThis.lastRememberedDestination;
  }

  return null;
}
