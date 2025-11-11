import { fetchHotelsByLocation } from "@/lib/googlePlaces";
import { getTopPlaces } from "@/lib/opentripmap";
import {
  getWikivoyageSections,
  getWikivoyageSectionContent,
} from "@/lib/wikivoyage";
import { getLocationImage } from "@/lib/getImage";
import { CachedImage } from "@/lib/cacheImage";

/** Fallback data if Wikivoyage section missing */
function fallback(label: string, place: string) {
  return [
    {
      name: `Historic Sites`,
      info: `Explore the ancient monuments, old towns, and heritage landmarks that define ${place}.`,
      image_query: `${place} historic architecture`
    },
    {
      name: `Nature & Scenic Views`,
      info: `Discover mountains, rivers, nature trails, and peaceful scenic spots in ${place}.`,
      image_query: `${place} scenic landscape`
    },
    {
      name: `Cultural Landmarks`,
      info: `Experience temples, museums, community spaces, and cultural gathering areas in ${place}.`,
      image_query: `${place} cultural landmark`
    },
    {
      name: `Local Markets & Streets`,
      info: `Walk through local markets, vibrant streets, and buzzing public squares in ${place}.`,
      image_query: `${place} street market`
    }
  ];
}


/** ✅ Convert a sentence into a meaningful title */
function createTitle(sentence: string) {
  const stopwords = [
    "the","of","and","in","to","a","for","is","are","on","with","as","its","by","an","from","that","this"
  ];

  const words = sentence.split(" ").slice(0, 10);
  const filtered = words.filter((w) => !stopwords.includes(w.toLowerCase()));

  const capitalized = filtered
    .slice(0, 4)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return capitalized || "Local Culture";
}

/** ✅ Attach high-quality unique images to each card */
async function attachImages(list: any[], place: string, label: string) {
  if (!Array.isArray(list) || !list.length) return;

  const styleTags = [
    "traditional", "heritage", "street", "authentic", "portrait",
    "festival", "local life", "travel photography", "cultural event"
  ];

  await Promise.all(
    list.map(async (item, index) => {
      const base = item.name.replace(/[^\w\s]/g, "").split(" ").slice(0, 4).join(" ");

      const queries = [
        `${place} ${base} ${styleTags[index % styleTags.length]}`,
        `${place} ${label} ${styleTags[(index + 3) % styleTags.length]}`,
        `${place} local traditions ${base}`,
        `${place} culture community life`,
      ];

      let img: CachedImage | null = null;
      for (const q of queries) {
        img = await getLocationImage(q);
        if (img?.url) break;
      }

      item.image = img?.url || "https://placehold.co/800x600?text=No+Image";
      item.author = img?.meta?.author ?? null;
      item.author_url = img?.meta?.author_url ?? null;
      item.download_location = img?.meta?.download_location ?? null;
    })
  );
}

export async function getDestinationData(place: string, country = "India") {
  try {
    console.log(`🔍 Fetching destination data for: ${place}`);

    // 1) Hotels
    const hotels = await fetchHotelsByLocation(place);

    // 2) Top Places
    let spots = await getTopPlaces(place);
    if (!spots?.length) spots = fallback("Attractions", place);

    // 3) Wikivoyage Section IDs
    const sections = await getWikivoyageSections(place);

    // 4) Convert Wikivoyage text → Cards with **meaningful titles**
    async function extract(sectionId: string | null, label: string) {
      const sentences = await getWikivoyageSectionContent(place, sectionId);
      if (!sentences || !sentences.length) return fallback(label, place);

      return sentences.slice(0, 4).map((text: string) => {
        const name = createTitle(text);
        return {
          name,
          info: text,
          image_query: `${place} ${name} ${label.toLowerCase()} culture`,
        };
      });
    }

    const culture = await extract(sections?.culture, "Culture");
    const food = await extract(sections?.food, "Food");
    const festivals = await extract(sections?.festivals, "Festivals");

    // 5) Attach images (unique per card)
    await Promise.all([
      attachImages(spots, place, "Attractions"),
      attachImages(culture, place, "Culture"),
      attachImages(food, place, "Food"),
      attachImages(festivals, place, "Festivals"),
    ]);

    // 6) Hero Image
    let hero: CachedImage =
      await getLocationImage(`${place} landmark scenic`) ||
      await getLocationImage(`${place} travel photography`) ||
      await getLocationImage(place);

    return {
      id: place.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: place,
      image: hero?.url ?? null,
      hero_meta: hero?.meta ?? null,
      spots,
      culture,
      food,
      festivals,
      location: hotels?.[0]?.address || `${place}, ${country}`,
      hotels,
    };
  } catch (err) {
    console.error("❌ getDestinationData failed:", err);
    return null;
  }
}
