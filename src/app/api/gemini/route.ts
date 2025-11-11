// C:\review3\src\app\api\gemini\route.ts
import { NextResponse } from "next/server";
import { getGeminiDescription } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt || prompt.trim() === "") {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    const text = await getGeminiDescription(prompt);
    return NextResponse.json({ text });

  } catch (error: any) {
    console.error("❌ Gemini API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate response", details: error?.message },
      { status: 500 }
    );
  }
}
