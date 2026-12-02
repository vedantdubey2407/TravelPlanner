/**
 * Fake responses for every external API the planner calls, keyed by host.
 * Used by the pipeline tests and by `scripts/mock-fetch.mjs` for offline demos.
 */
export function mockResponse(url: string): unknown | null {
  const u = new URL(url);
  if (u.host === "nominatim.openstreetmap.org") {
    return [
      {
        lat: "26.9154576",
        lon: "75.8189817",
        name: "Jaipur",
        display_name: "Jaipur, Jaipur Municipal Corporation, Jaipur Tehsil, Jaipur, Rajasthan, 302001, India",
        boundingbox: ["26.77", "27.03", "75.65", "75.95"],
        address: { country: "India", state: "Rajasthan" },
        extratags: { wikipedia: "en:Jaipur" },
      },
    ];
  }
  if (u.host === "photon.komoot.io") {
    return { features: [{ geometry: { coordinates: [75.8, 26.9] }, properties: { name: "Jaipur", state: "Rajasthan", country: "India" } }] };
  }
  if (u.host === "en.wikipedia.org" && u.pathname.startsWith("/api/rest_v1/page/summary")) {
    return {
      title: "Jaipur",
      extract: "Jaipur is the capital and the largest city of the Indian state of Rajasthan. It is known as the Pink City.",
      originalimage: { source: "https://upload.wikimedia.org/jaipur.jpg" },
      content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Jaipur" } },
    };
  }
  if (u.host === "en.wikipedia.org" && u.searchParams.get("prop")?.startsWith("extracts")) {
    const titles = (u.searchParams.get("titles") ?? "").split("|");
    return { query: { pages: titles.map((title) => ({ title, extract: `${title} is a famous landmark. It draws many visitors.` })) } };
  }
  if (u.host === "en.wikipedia.org") {
    const P = (pageid: number, title: string, lat: number, lon: number, description: string, views: number) => ({
      pageid,
      title,
      description,
      coordinates: [{ lat, lon }],
      thumbnail: { source: `https://upload.wikimedia.org/${pageid}.jpg` },
      fullurl: `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      pageviews: { "2026-11-01": views },
    });
    return {
      query: {
        pages: [
          P(1, "Hawa Mahal", 26.9239, 75.8267, "palace in Jaipur", 90000),
          P(2, "City Palace, Jaipur", 26.9258, 75.8237, "palace complex", 60000),
          P(3, "Jantar Mantar, Jaipur", 26.9248, 75.8246, "astronomical observatory", 50000),
          P(4, "Albert Hall Museum", 26.9116, 75.8195, "museum in Jaipur", 30000),
          P(5, "Amer Fort", 26.9855, 75.8513, "fort in Rajasthan", 120000),
          P(6, "Panna Meena ka Kund", 26.9876, 75.8555, "stepwell", 8000),
          P(7, "Jaigarh Fort", 26.9851, 75.8456, "fortress", 40000),
          P(8, "Nahargarh Fort", 26.9373, 75.8155, "fort", 45000),
          P(9, "Birla Mandir, Jaipur", 26.8921, 75.8155, "Hindu temple", 20000),
          P(10, "Galtaji", 26.9172, 75.8581, "Hindu pilgrimage site and temple", 15000),
          P(11, "Jaipur Junction railway station", 26.92, 75.78, "railway station", 99999),
          P(12, "Johari Bazaar", 26.9221, 75.8268, "market in Jaipur", 12000),
        ],
      },
    };
  }
  if (u.host.endsWith("open-meteo.com")) {
    const start = u.searchParams.get("start_date")!;
    const end = u.searchParams.get("end_date")!;
    const time: string[] = [];
    for (let d = new Date(start + "T00:00:00Z"); d <= new Date(end + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
      time.push(d.toISOString().slice(0, 10));
    }
    return {
      daily: {
        time,
        weather_code: time.map((_, i) => [0, 2, 61][i % 3]),
        temperature_2m_max: time.map((_, i) => 27 + i),
        temperature_2m_min: time.map(() => 12),
        precipitation_probability_max: time.map((_, i) => (i % 3 === 2 ? 60 : 5)),
        precipitation_sum: time.map((_, i) => (i % 3 === 2 ? 4 : 0)),
      },
    };
  }
  return null;
}
