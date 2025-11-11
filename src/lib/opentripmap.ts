const API_KEY = process.env.GEOAPIFY_API_KEY;

export async function getTopPlaces(place: string) {
  if (!API_KEY) {
    console.warn("⚠️ Missing GEOAPIFY_API_KEY in .env.local");
    return [];
  }

  try {
    // 1) Get coordinates for the place
    const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
      place
    )}&format=json&apiKey=${API_KEY}`;

    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    const location = geoData.results?.[0];
    if (!location?.lat || !location?.lon) return [];

    // 2) Fetch tourism attractions around the place
    const placesUrl = `https://api.geoapify.com/v2/places?categories=tourism.attraction&filter=circle:${location.lon},${location.lat},12000&limit=12&apiKey=${API_KEY}`;

    const listRes = await fetch(placesUrl);
    const data = await listRes.json();

    if (!data?.features || data.features.length === 0) return [];

    // 3) Clean, format, and extract reliable info
    return data.features.slice(0, 6).map((d: any) => {
      const props = d.properties || {};

      const name =
        props.name ||
        props.street ||
        props.address_line1 ||
        props.formatted ||
        `${place} Attraction`;

      // ✅ Ensure `info` is always a string before cleaning
      let info: string =
        props.description ||
        props.datasource?.raw?.info ||
        props.details ||
        `A notable place to visit in ${place}.`;

      info = String(info) // <-- the fix
        .replace(/\s+/g, " ")
        .replace(/\[[^\]]*\]/g, "")
        .replace(/See also:.*/gi, "")
        .trim();

      // ✅ Unique image query to avoid duplicates
      const image_query = `${name} ${place} tourism photography scenic`;

      return {
        name,
        info,
        image_query,
      };
    });

  } catch (err) {
    console.error("❌ Geoapify (Top Places) Error:", err);
    return [];
  }
}
