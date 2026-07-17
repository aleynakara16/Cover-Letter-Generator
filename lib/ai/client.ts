import OpenAI from "openai";

// Google's Gemini API exposes an OpenAI-compatible endpoint, so the
// `openai` SDK can talk to it directly by pointing baseURL here.
// Free API keys are available at https://aistudio.google.com/apikey
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

export const AI_MODEL = process.env.GEMINI_MODEL ?? "gemini-flash-latest";

let cachedClient: OpenAI | null = null;

export function getAIClient(): OpenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey, baseURL: GEMINI_BASE_URL });
  }
  return cachedClient;
}
