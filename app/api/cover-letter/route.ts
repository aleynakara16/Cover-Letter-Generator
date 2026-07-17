import { NextRequest } from "next/server";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";
import { buildCoverLetterPrompt } from "@/lib/prompts/cover-letter";
import { coverLetterSchema } from "@/lib/schemas";
import { isRateLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please wait a minute and try again." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const client = getAIClient();
  if (!client) {
    return new Response(
      JSON.stringify({
        error:
          "GEMINI_API_KEY is not configured on the server. Add a free key from aistudio.google.com/apikey to .env.local to enable generation.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = coverLetterSchema.safeParse(json);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Invalid input" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { system, user } = buildCoverLetterPrompt(parsed.data);

  try {
    const completion = await client.chat.completions.create({
      model: AI_MODEL,
      stream: true,
      temperature: 0.7,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of completion) {
            const token = chunk.choices[0]?.delta?.content ?? "";
            if (token) controller.enqueue(encoder.encode(token));
          }
        } catch (err) {
          controller.error(err);
          return;
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Generation failed. Please try again." }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }
}
