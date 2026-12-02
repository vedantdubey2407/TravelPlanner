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

/**
 * Google retires model names regularly (new keys lost access to gemini-2.5-flash in 2026).
 * Try GEMINI_MODEL first if set, then current models in order, and remember whichever works.
 */
export const MODEL_CANDIDATES = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite"];
let workingModel: string | null = null;

export function currentModel() {
  return workingModel ?? env.geminiModel ?? MODEL_CANDIDATES[0];
}

function isModelUnavailable(err: unknown) {
  const e = err as { status?: number; message?: string };
  return e.status === 404 || /no longer available|is not found|not supported for generateContent/i.test(e.message ?? "");
}

/** Run `fn` with the first model this API key can use. */
export async function withModel<T>(fn: (model: string) => Promise<T>): Promise<T> {
  const order = workingModel
    ? [workingModel]
    : [...new Set([env.geminiModel, ...MODEL_CANDIDATES].filter((m): m is string => !!m))];
  let lastErr: unknown;
  for (const model of order) {
    try {
      const result = await fn(model);
      workingModel = model;
      return result;
    } catch (err) {
      lastErr = err;
      if (!isModelUnavailable(err)) throw err;
      console.warn(`[gemini] model ${model} unavailable for this key, trying the next one`);
      if (workingModel === model) workingModel = null;
    }
  }
  throw lastErr;
}

/** Light thinking for 2.5 flash models; newer models pick sensible defaults themselves. */
function thinking(model: string) {
  return model.startsWith("gemini-2.5-flash") && !model.includes("lite") ? { thinkingConfig: { thinkingBudget: 512 } } : {};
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
const SIMPLE_KEYS = new Set(["type", "properties", "required", "items", "enum"]);

/** Bare-bones version of a schema (types and structure only) for models that reject constraints. */
export function simplifySchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(simplifySchema);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) {
    if (!SIMPLE_KEYS.has(k)) continue;
    out[k] = k === "properties" ? Object.fromEntries(Object.entries(v as object).map(([pk, pv]) => [pk, simplifySchema(pv)])) : simplifySchema(v);
  }
  return out;
}

/** Models sometimes wrap the answer ({"plan": {...}}) — unwrap a single-key object if that matches. */
export function unwrapJson<T extends z.ZodType>(json: unknown, schema: T): unknown {
  if (schema.safeParse(json).success) return json;
  if (json && typeof json === "object" && !Array.isArray(json)) {
    const values = Object.values(json);
    if (values.length === 1 && values[0] && typeof values[0] === "object" && schema.safeParse(values[0]).success) return values[0];
  }
  return json;
}

function shortError(err: unknown) {
  const e = err as { status?: number; message?: string };
  return `${e.status ?? ""} ${(e.message ?? String(err)).replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza…")}`.trim().slice(0, 200);
}

/**
 * Ask Gemini for JSON matching `schema`, then validate it with zod. Some models reject parts
 * of a JSON Schema, so this tries (1) the full schema, (2) a simplified schema, (3) plain JSON
 * mode with the schema written into the prompt. Every attempt is validated.
 */
export async function generateJson<T extends z.ZodType>(opts: {
  schema: T;
  system: string;
  prompt: string;
  timeoutMs?: number;
}): Promise<z.infer<T>> {
  const full = toGeminiSchema(z.toJSONSchema(opts.schema));
  const simple = simplifySchema(full);
  const attempts: { label: string; schema?: unknown; prompt: string }[] = [
    { label: "schema", schema: full, prompt: opts.prompt },
    { label: "simple-schema", schema: simple, prompt: opts.prompt },
    {
      label: "prompt-schema",
      prompt: `${opts.prompt}\n\nRespond with ONLY a JSON object (no wrapper key, no markdown) that follows this JSON Schema exactly:\n${JSON.stringify(simple)}`,
    },
  ];

  const notes: string[] = [];
  for (const attempt of attempts) {
    let text: string;
    try {
      const res = await withModel((model) =>
        ai().models.generateContent({
          model,
          contents: attempt.prompt,
          config: {
            systemInstruction: opts.system,
            responseMimeType: "application/json",
            ...(attempt.schema ? { responseJsonSchema: attempt.schema } : {}),
            temperature: 0.6,
            abortSignal: AbortSignal.timeout(opts.timeoutMs ?? 60_000),
            ...thinking(model),
          },
        }),
      );
      text = res.text ?? "";
    } catch (err) {
      const status = (err as { status?: number }).status;
      notes.push(`${attempt.label}: ${shortError(err)}`);
      if (status === 400) continue; // request rejected (usually the schema) → try the next form
      throw new Error(notes.join(" | "));
    }

    try {
      const json = unwrapJson(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "")), opts.schema);
      const parsed = opts.schema.safeParse(json);
      if (parsed.success) {
        if (notes.length) console.warn("[gemini] structured output needed a fallback:", notes.join(" | "));
        return parsed.data;
      }
      const keys = json && typeof json === "object" ? Object.keys(json).slice(0, 8).join(",") : typeof json;
      notes.push(`${attempt.label}: output didn't match (${parsed.error.issues.slice(0, 2).map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}; top-level keys: ${keys})`);
    } catch (err) {
      notes.push(`${attempt.label}: invalid JSON (${shortError(err)})`);
    }
  }
  throw new Error(notes.join(" | "));
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

/** Stream a chat completion as plain text chunks. */
export async function streamChat(system: string, turns: ChatTurn[]) {
  const stream = await withModel((model) =>
    ai().models.generateContentStream({
      model,
      contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
      config: { systemInstruction: system, temperature: 0.7, abortSignal: AbortSignal.timeout(60_000), ...thinking(model) },
    }),
  );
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

/** Tiny call used by /api/health?check=ai. */
export async function pingModel() {
  const res = await withModel((model) =>
    ai().models.generateContent({
      model,
      contents: "Reply with the single word: pong",
      config: { maxOutputTokens: 20, abortSignal: AbortSignal.timeout(20_000) },
    }),
  );
  return { model: currentModel(), reply: res.text?.trim() };
}
