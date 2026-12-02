import "server-only";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env } from "../env";

let client: GoogleGenAI | null = null;
function ai() {
  if (!env.geminiKey) throw new Error("GEMINI_API_KEY is not configured");
  client ??= new GoogleGenAI({ apiKey: env.geminiKey });
  return client;
}

/** Light thinking for flash models: better plans without 30s+ latency. */
function thinking() {
  return env.geminiModel.startsWith("gemini-2.5-flash") ? { thinkingConfig: { thinkingBudget: 512 } } : {};
}

const ALLOWED_KEYS = new Set([
  "type",
  "properties",
  "required",
  "items",
  "enum",
  "description",
  "minimum",
  "maximum",
  "minItems",
  "maxItems",
  "anyOf",
]);

/** Reduce a zod-generated JSON Schema to the subset Gemini's structured output understands. */
export function toGeminiSchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(toGeminiSchema);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) {
    if (!ALLOWED_KEYS.has(k)) continue;
    if (k === "properties") {
      out[k] = Object.fromEntries(Object.entries(v as object).map(([pk, pv]) => [pk, toGeminiSchema(pv)]));
    } else {
      out[k] = toGeminiSchema(v);
    }
  }
  return out;
}

/**
 * Ask Gemini for JSON matching `schema`, then validate it with zod.
 * If the API rejects the schema we retry once with plain JSON mode.
 */
export async function generateJson<T extends z.ZodType>(opts: {
  schema: T;
  system: string;
  prompt: string;
  timeoutMs?: number;
}): Promise<z.infer<T>> {
  const jsonSchema = toGeminiSchema(z.toJSONSchema(opts.schema));
  const call = (withSchema: boolean) =>
    ai().models.generateContent({
      model: env.geminiModel,
      contents: opts.prompt,
      config: {
        systemInstruction: opts.system,
        responseMimeType: "application/json",
        ...(withSchema ? { responseJsonSchema: jsonSchema } : {}),
        temperature: 0.6,
        abortSignal: AbortSignal.timeout(opts.timeoutMs ?? 60_000),
        ...thinking(),
      },
    });

  let res;
  try {
    res = await call(true);
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status !== 400) throw err;
    res = await call(false);
  }

  const text = res.text ?? "";
  const json = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
  return opts.schema.parse(json);
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

/** Stream a chat completion as plain text chunks. */
export async function streamChat(system: string, turns: ChatTurn[]) {
  const stream = await ai().models.generateContentStream({
    model: env.geminiModel,
    contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
    config: { systemInstruction: system, temperature: 0.7, abortSignal: AbortSignal.timeout(60_000), ...thinking() },
  });
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
        }
      } catch (err) {
        console.error("[chat stream]", err);
        controller.enqueue(encoder.encode("\n\n_Sorry — the response was interrupted. Please try again._"));
      } finally {
        controller.close();
      }
    },
  });
}
