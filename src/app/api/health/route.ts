import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { env, features } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Hide anything that looks like an API key before showing an error. */
function redact(s: string) {
  return s.replace(/AIza[0-9A-Za-z_-]{20,}/g, "AIza…(hidden)").slice(0, 400);
}

/**
 * GET /api/health            → which integrations are configured
 * GET /api/health?check=ai   → also makes a tiny Gemini call and reports Google's answer
 */
export async function GET(req: Request) {
  const base = {
    ok: true,
    ai: features.ai ? env.geminiModel : false,
    database: env.databaseUrl.startsWith("file:") ? "local-sqlite" : "remote-libsql",
  };
  if (new URL(req.url).searchParams.get("check") !== "ai") return NextResponse.json(base);

  if (!features.ai) return NextResponse.json({ ...base, aiCheck: "no GEMINI_API_KEY set (restart the server after editing .env.local)" });
  if (!rateLimit(`health:${clientIp(req)}`, 5, 60_000).ok) return NextResponse.json({ ...base, aiCheck: "rate limited, try again in a minute" });

  const started = Date.now();
  try {
    const ai = new GoogleGenAI({ apiKey: env.geminiKey! });
    const res = await ai.models.generateContent({
      model: env.geminiModel,
      contents: "Reply with the single word: pong",
      config: { maxOutputTokens: 20, abortSignal: AbortSignal.timeout(20_000) },
    });
    return NextResponse.json({ ...base, aiCheck: "ok", reply: res.text?.trim(), ms: Date.now() - started });
  } catch (err) {
    const e = err as { status?: number; message?: string; cause?: { code?: string; message?: string } };
    return NextResponse.json({
      ...base,
      aiCheck: "error",
      status: e.status ?? null,
      message: redact(e.message ?? String(err)),
      cause: e.cause ? redact(`${e.cause.code ?? ""} ${e.cause.message ?? ""}`.trim()) : undefined,
    });
  }
}
