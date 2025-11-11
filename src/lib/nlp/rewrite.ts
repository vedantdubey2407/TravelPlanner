import { pipeline } from "@xenova/transformers";

let generator: any = null;

export async function rewriteResponse(content: string) {
  if (!generator) {
    generator = await pipeline("text2text-generation", "Xenova/flan-t5-base");
  }

  // ✅ Strong rewriting instructions to prevent repetition
  const prompt = `
Rewrite the following travel information in a friendly, clear, tour-guide tone.
- DO NOT repeat words.
- DO NOT list the same place multiple times.
- Keep it short and helpful (6–10 lines max).
- If places have similar names, mention them only once.
- Make the response smooth and natural.

Text:
${content}
`;

  const result = await generator(prompt, {
    max_new_tokens: 180,
    temperature: 0.55,
    top_p: 0.9,
    repetition_penalty: 1.7, // ✅ Stops loops
  });

  return result[0].generated_text.trim();
}
