import { GoogleGenAI } from "@google/genai";
import { buildCoverLetterPrompt } from "@/lib/prompts";
import { DEFAULT_GEMINI_MODEL, type CoverLetterInput } from "@/lib/types";

const MAX_OUTPUT_TOKENS = 4096;
const REQUEST_TIMEOUT_MS = 60_000;

export type GeminiErrorCode =
  | "missing_key"
  | "invalid_key"
  | "rate_limit"
  | "bad_request"
  | "network"
  | "empty_response"
  | "aborted"
  | "unknown";

export class GeminiError extends Error {
  readonly code: GeminiErrorCode;

  constructor(code: GeminiErrorCode, message: string) {
    super(message);
    this.name = "GeminiError";
    this.code = code;
  }
}

function extractStatus(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  if ("status" in err) {
    const num = Number((err as { status?: unknown }).status);
    if (!Number.isNaN(num) && num > 0) return num;
  }
  if ("statusCode" in err) {
    const num = Number((err as { statusCode?: unknown }).statusCode);
    if (!Number.isNaN(num) && num > 0) return num;
  }
  return undefined;
}

export function classifyGeminiError(
  err: unknown,
  signal?: AbortSignal
): GeminiError {
  if (err instanceof GeminiError) return err;

  if (
    signal?.aborted ||
    (err instanceof DOMException && err.name === "AbortError") ||
    (err instanceof Error && err.name === "AbortError")
  ) {
    return new GeminiError("aborted", "Generation stopped.");
  }

  const status = extractStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err ?? "");
  const lower = rawMessage.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("permission_denied") ||
    lower.includes("unauthenticated")
  ) {
    return new GeminiError(
      "invalid_key",
      "Invalid or unauthorized Gemini API key (401/403). Verify your key in Settings."
    );
  }

  if (
    status === 429 ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return new GeminiError(
      "rate_limit",
      "Gemini API rate limit or quota reached (429). Wait a moment and try again."
    );
  }

  if (status === 400) {
    return new GeminiError(
      "bad_request",
      "Gemini could not process this request (400). Check your model name or shorten your input."
    );
  }

  if (
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("network error") ||
    lower.includes("load failed") ||
    lower.includes("internet_disconnected")
  ) {
    return new GeminiError(
      "network",
      "Network error while reaching Gemini API. Check your internet connection and try again."
    );
  }

  return new GeminiError(
    "unknown",
    rawMessage || "Generation failed. Please try again."
  );
}

function createClient(apiKey: string): GoogleGenAI {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new GeminiError(
      "missing_key",
      "Gemini API key is missing. Add your key in Settings to generate cover letters."
    );
  }

  return new GoogleGenAI({
    apiKey: trimmedKey,
    httpOptions: { timeout: REQUEST_TIMEOUT_MS },
  });
}

export interface StreamCoverLetterOptions {
  apiKey: string;
  model?: string;
  input: CoverLetterInput;
  signal?: AbortSignal;
  onChunk: (delta: string) => void;
}

export async function streamCoverLetter({
  apiKey,
  model,
  input,
  signal,
  onChunk,
}: StreamCoverLetterOptions): Promise<string> {
  const client = createClient(apiKey);
  const { system, user } = buildCoverLetterPrompt(input);
  const resolvedModel = model?.trim() || DEFAULT_GEMINI_MODEL;

  let accumulated = "";

  try {
    const completionStream = await client.interactions.create(
      {
        model: resolvedModel,
        input: user,
        system_instruction: system,
        store: false,
        stream: true,
        generation_config: {
          max_output_tokens: MAX_OUTPUT_TOKENS,
          thinking_level: "low",
        },
      },
      { signal }
    );

    for await (const event of completionStream) {
      if (signal?.aborted) {
        throw new GeminiError("aborted", "Generation stopped.");
      }

      if (
        event.event_type === "step.delta" &&
        event.delta?.type === "text" &&
        event.delta.text
      ) {
        accumulated += event.delta.text;
        onChunk(event.delta.text);
      } else if (event.event_type === "error") {
        throw new Error(
          event.error?.message ?? "Gemini returned a stream error."
        );
      }
    }
  } catch (err) {
    throw classifyGeminiError(err, signal);
  }

  if (!accumulated.trim()) {
    throw new GeminiError(
      "empty_response",
      "Gemini returned an empty response. Please try again."
    );
  }

  return accumulated;
}

export async function testGeminiConnection(
  apiKey: string,
  model?: string
): Promise<{ ok: true; model: string } | { ok: false; error: GeminiError }> {
  const resolvedModel = model?.trim() || DEFAULT_GEMINI_MODEL;
  try {
    const client = createClient(apiKey);
    const interaction = await client.interactions.create({
      model: resolvedModel,
      input: "Reply with OK.",
      store: false,
      generation_config: {
        max_output_tokens: 64,
        thinking_level: "low",
      },
    });

    if (!interaction.output_text?.trim()) {
      return {
        ok: false,
        error: new GeminiError(
          "empty_response",
          "Connected, but the model returned an empty response."
        ),
      };
    }

    return { ok: true, model: resolvedModel };
  } catch (err) {
    return { ok: false, error: classifyGeminiError(err) };
  }
}
