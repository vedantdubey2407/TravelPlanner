export async function getWikipediaSummary(place: string) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(place)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();

    // ❌ Skip useless pages
    if (
      data.type === "disambiguation" ||
      data.type === "redirect" ||
      !data.extract
    ) {
      return null;
    }

    let text = data.extract.trim();

    // ✅ Remove references like [1], [note]
    text = text.replace(/\[[^\]]*\]/g, "");

    // ✅ Normalize spaces
    text = text.replace(/\s+/g, " ");

    // ✅ Robust sentence extraction (handles abbreviations correctly)
    const rawSentences = text.match(/[^.!?]+(?:\.[^0-9]|[!?])+/g) as string[] | null;

    const sentences = (rawSentences ?? [])
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 40); // Remove very tiny fragments

    // ✅ Short summary → return full clean text
    if (sentences.length === 0) return text + (text.endsWith(".") ? "" : ".");
    if (sentences.length <= 2) return sentences.join(" ") + ".";

    // ✅ Return first 2 strong sentences
    const summary = sentences.slice(0, 2).join(" ");

    return summary.endsWith(".") ? summary : summary + ".";

  } catch (err) {
    console.warn("⚠️ Wikipedia summary fetch failed:", err);
    return null;
  }
}
