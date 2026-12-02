import { NextResponse } from "next/server";
import { env, features } from "@/lib/env";

export function GET() {
  return NextResponse.json({
    ok: true,
    ai: features.ai ? env.geminiModel : false,
    database: env.databaseUrl.startsWith("file:") ? "local-sqlite" : "remote-libsql",
  });
}
