const API_URL = "https://en.wikivoyage.org/w/api.php";

/** Get section IDs for Culture, Food, Festivals */
export async function getWikivoyageSections(place: string) {
  try {
    const url = `${API_URL}?action=parse&page=${encodeURIComponent(
      place
    )}&prop=sections&format=json&origin=*`;

    const data = await fetch(url).then((r) => r.json());
    const sections = data?.parse?.sections;
    if (!sections) return null;

    function find(title: string) {
      return sections.find((s: any) =>
        s.line.toLowerCase().includes(title.toLowerCase())
      )?.index ?? null;
    }

    return {
      culture: find("Culture") || find("Understand"),
      food: find("Eat") || find("Cuisine") || find("Food"),
      festivals:
        find("Festivals") || find("Events") || find("Do") || find("Celebrations"),
    };
  } catch {
    return null;
  }
}

/** Clean + extract readable sentences from Wikivoyage */
export async function getWikivoyageSectionContent(
  place: string,
  sectionIndex: string | null
) {
  if (!sectionIndex) return null;

  try {
    const url = `${API_URL}?action=parse&page=${encodeURIComponent(
      place
    )}&section=${sectionIndex}&prop=text&format=json&origin=*`;

    const data = await fetch(url).then((r) => r.json());
    let html = data?.parse?.text?.["*"] ?? "";

    // ✅ REMOVE STYLE, TABLES, SCRIPTS, QUICKBAR
    html = html
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<table[\s\S]*?<\/table>/gi, "") // removes infobox/quickbar
      .replace(/<script[\s\S]*?<\/script>/gi, "");

    // ✅ Strip remaining HTML
    let text = html.replace(/<[^>]*>/g, " ");

    // ✅ Remove wiki formatting junk
    text = text
      .replace(/\[[^\]]*\]/g, "") // remove [1], [edit], etc
      .replace(/\([^()]*\)/g, "") // remove (link)
      .replace(/See also:.*/gi, "")
      .replace(/Coordinates:.*/gi, "")
      .replace(/Add listing|Get in|Get around|Stay safe|Go next/gi, "")
      .replace(/wv-quickbar[^}]*\}/gi, "") // REMOVE CSS JUNK YOU SAW
      .replace(/\s+/g, " ")
      .trim();

    // ✅ Split into well-formed sentences
    const rawSentences = text.match(/[^.!?]+[.!?]/g) as string[] | null;
    if (!rawSentences) return null;

    const sentences = rawSentences
      .map((s) => s.trim())
      .filter(
        (s) =>
          s.length > 50 && // remove tiny fragments
          !s.toLowerCase().includes("wikivoyage") &&
          !s.toLowerCase().includes("table") &&
          !s.startsWith("{") &&
          !s.includes(";") &&
          !/^\d+$/.test(s)
      )
      .slice(0, 6);

    return sentences.length ? sentences : null;
  } catch (err) {
    console.warn("⚠️ Wikivoyage parse failed:", err);
    return null;
  }
}
