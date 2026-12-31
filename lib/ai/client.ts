import { GoogleGenAI } from "@google/genai";

// Users supply their own Google Gemini API key via GOOGLE_GENERATIVE_AI_API_KEY
// (or GEMINI_API_KEY as a fallback). Keys can be created at https://aistudio.google.com/apikey
export const AI_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-helium";

const REQUEST_TIMEOUT_MS = 60_000;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function resolveApiKey(): string | null {
  const key =
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim();
  return key ? key : null;
}

export function isAIConfigured(): boolean {
  return resolveApiKey() !== null;
}

export function getAIClient(): GoogleGenAI | null {
  const apiKey = resolveApiKey();
  if (!apiKey) return null;

  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: REQUEST_TIMEOUT_MS },
    });
    cachedApiKey = apiKey;
  }

  return cachedClient;
}
