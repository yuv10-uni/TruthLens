import { NextResponse } from "next/server";
import { runTruthLens } from "@/lib/agents/orchestrator";
import type { InputMode } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60; // seconds (Vercel Hobby allows up to 60)

export async function POST(req: Request) {
  let body: { mode?: string; content?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const mode = body.mode as InputMode;
  const content = (body.content ?? "").trim();
  if (!["text", "headline", "url"].includes(mode)) {
    return NextResponse.json({ error: "Unknown input type." }, { status: 400 });
  }
  if (content.length < (mode === "headline" ? 10 : mode === "url" ? 8 : 40)) {
    return NextResponse.json({ error: "Please enter more text to analyze." }, { status: 400 });
  }
  if (content.length > 12000) {
    return NextResponse.json({ error: "Text is too long (max 12,000 characters)." }, { status: 400 });
  }

  try {
    const result = await runTruthLens(mode, content);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Analysis failed." }, { status: 422 });
  }
}
