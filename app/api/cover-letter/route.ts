import { NextRequest } from "next/server";
import { getAIClient, AI_MODEL } from "@/lib/ai/client";
import { buildCoverLetterPrompt } from "@/lib/prompts/cover-letter";
import { coverLetterSchema } from "@/lib/schemas";
import { checkRateLimit, RATE_LIMIT_MAX_REQUESTS } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

// max_output_tokens covers both internal thinking and final response tokens,
// so keep generous headroom and use low thinking for fast, concise writing.
const MAX_OUTPUT_TOKENS = 4096;

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : undefined;

  if (status === 401 || status === 403) {
    return {
      status: 502,
      message:
        "Invalid or unauthorized Gemini API key. Check your GOOGLE_GENERATIVE_AI_API_KEY in .env.local.",
    };
  }

  if (status === 429) {
    return {
      status: 429,
      message:
        "Gemini API rate limit or quota reached. Please wait a moment and try again.",
    };
  }

  if (status === 400) {
    return {
      status: 400,
      message:
        "The request could not be processed by Gemini. Try shortening or editing your input.",
    };
  }

  return {
    status: 502,
    message: "Generation failed. Please try again.",
  };
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip);
  const rateLimitHeaders = {
    "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
  };

  if (rateLimit.limited) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((rateLimit.resetAt - Date.now()) / 1000)
    );
    return new Response(
      JSON.stringify({
        error: "Too many requests. Please wait a minute and try again.",
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(retryAfterSeconds),
          ...rateLimitHeaders,
        },
      }
    );
  }

  const client = getAIClient();
  if (!client) {
    return new Response(
      JSON.stringify({
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY is not configured. Add a key from aistudio.google.com/apikey to .env.local to enable generation.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...rateLimitHeaders },
      }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = coverLetterSchema.safeParse(json);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({
        error: parsed.error.issues[0]?.message ?? "Invalid input.",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json", ...rateLimitHeaders },
      }
    );
  }

  const { system, user } = buildCoverLetterPrompt(parsed.data);

  try {
    const completionStream = await client.interactions.create(
      {
        model: AI_MODEL,
        input: user,
        system_instruction: system,
        store: false,
        stream: true,
        generation_config: {
          max_output_tokens: MAX_OUTPUT_TOKENS,
          thinking_level: "low",
        },
      },
      {
        signal: request.signal,
      }
    );

    const encoder = new TextEncoder();
    const iterator = completionStream[Symbol.asyncIterator]();
    let emittedAnyText = false;

    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (request.signal.aborted) {
          await iterator.return?.();
          controller.close();
          return;
        }

        try {
          for (;;) {
            const { value: event, done } = await iterator.next();
            if (done) {
              if (!emittedAnyText) {
                console.warn("[api/cover-letter] stream finished with no text output");
              }
              controller.close();
              return;
            }
            if (
              event.event_type === "step.delta" &&
              event.delta?.type === "text" &&
              event.delta.text
            ) {
              emittedAnyText = true;
              controller.enqueue(encoder.encode(event.delta.text));
              return;
            }
            if (event.event_type === "error") {
              console.error("[api/cover-letter] Gemini stream error event:", event.error);
              controller.error(
                new Error(event.error?.message ?? "Gemini returned a stream error.")
              );
              return;
            }
          }
        } catch (err) {
          if (request.signal.aborted) {
            controller.close();
            return;
          }
          console.error("[api/cover-letter] stream error:", err);
          controller.error(err);
        }
      },
      async cancel() {
        await iterator.return?.();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        ...rateLimitHeaders,
      },
    });
  } catch (err) {
    if (request.signal.aborted) {
      return new Response(null, { status: 499 });
    }
    console.error("[api/cover-letter] generation error:", err);
    const { status, message } = classifyGeminiError(err);
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json", ...rateLimitHeaders },
    });
  }
}
