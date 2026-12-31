import { NextResponse } from "next/server";
import { AI_MODEL, isAIConfigured } from "@/lib/ai/client";

export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      aiConfigured: isAIConfigured(),
      model: AI_MODEL,
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
