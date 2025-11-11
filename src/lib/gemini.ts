export async function getGeminiDescription(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("❌ Missing GEMINI_API_KEY in .env.local");
    return "";
  }

  const model = "models/gemini-2.5-flash";
  const apiUrl = `https://generativelanguage.googleapis.com/v1/${model}:generateText?key=${apiKey}`;

  console.log("📤 Sending request to Gemini...");
  console.log("📝 Prompt:", prompt);

  const payload = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 200,
    },
  };

  let textResponse = "";
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      } satisfies HeadersInit,
      body: JSON.stringify(payload),
    });

    textResponse = await res.text();
  } catch (err) {
    console.error("❌ Network error:", err);
    return "";
  }

  console.log("🔍 Gemini Raw Response:", textResponse);

  let data: any;
  try {
    data = JSON.parse(textResponse);
  } catch {
    console.error("❌ Response was NOT valid JSON.");
    return "";
  }

  const text =
    data?.candidates?.[0]?.outputText?.trim() ??
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ??
    "";

  console.log("✅ Extracted Text:", text);
  return text;
}
