export type Tone = "professional" | "startup" | "friendly" | "confident";

export const TONES: { value: Tone; label: string; description: string }[] = [
  {
    value: "professional",
    label: "Professional",
    description: "Polished and formal, suited for corporate roles",
  },
  {
    value: "startup",
    label: "Startup",
    description: "Energetic and direct, built for fast-moving teams",
  },
  {
    value: "friendly",
    label: "Friendly",
    description: "Warm and approachable, still credible",
  },
  {
    value: "confident",
    label: "Confident",
    description: "Assertive and outcome-driven",
  },
];

export type ThemeMode = "system" | "light" | "dark";

export const DEFAULT_GEMINI_MODEL = "gemini-helium";

export const GEMINI_MODELS: {
  value: string;
  label: string;
  description: string;
}[] = [
  {
    value: "gemini-helium",
    label: "Gemini Helium",
    description: "Fast, token-efficient default (recommended)",
  },
  {
    value: "gemini-4-neon",
    label: "Gemini 4 Neon",
    description: "Frontier intelligence with fast completion",
  },
  {
    value: "gemini-4-carbon",
    label: "Gemini 4 Carbon",
    description: "Strongest reasoning for complex roles",
  },
  {
    value: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash-Lite",
    description: "Fastest and lowest-cost generation",
  },
];

export interface CoverLetterInput {
  jobDescription: string;
  resume: string;
  tone: Tone;
}

export interface ExtensionSettings {
  apiKey: string;
  model: string;
  theme: ThemeMode;
}

export interface SavedResume {
  text: string;
  fileName: string | null;
  updatedAt: number;
}

export interface HistoryItem {
  id: string;
  content: string;
  tone: Tone;
  jobSnippet: string;
  sourceTitle?: string;
  sourceUrl?: string;
  createdAt: number;
}
