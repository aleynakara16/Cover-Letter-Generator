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

export interface CoverLetterInput {
  jobDescription: string;
  resume: string;
  tone: Tone;
}
