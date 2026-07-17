import type { CoverLetterInput, Tone } from "@/lib/types";

const TONE_GUIDANCE: Record<Tone, string> = {
  professional:
    "Formal, polished, and corporate. Use precise language, avoid slang, and keep sentences structured.",
  startup:
    "Energetic, direct, and outcome-oriented. Short punchy sentences. Show hustle and ownership.",
  friendly:
    "Warm and approachable while staying credible. Conversational but never sloppy.",
  confident:
    "Assertive and achievement-led. Lean on strong verbs and quantified impact.",
};

export function buildCoverLetterPrompt({
  jobDescription,
  resume,
  tone,
}: CoverLetterInput) {
  const system = `You are an expert career coach and professional cover letter writer. You write concise, tailored, ATS-friendly cover letters that connect a candidate's real experience to a specific job description. You never invent facts, employers, or credentials that are not present in the resume. You write in a ${tone} tone: ${TONE_GUIDANCE[tone]}`;

  const user = `Write a complete, ready-to-send cover letter for the job below, using only information present in the resume.

## Job Description
${jobDescription}

## Candidate Resume
${resume}

## Requirements
- 3 to 4 short paragraphs, no more than 320 words total.
- Open with a specific hook tied to the role or company, not a generic greeting.
- Connect 2-3 concrete achievements from the resume to requirements in the job description.
- Close with a confident, low-friction call to action.
- Do not fabricate companies, titles, dates, or metrics not present in the resume.
- Do not include placeholder brackets like [Company Name] — infer the company/role name from the job description if present, otherwise write generically without brackets.
- Output plain text only, formatted as a letter (no markdown headers, no code fences).`;

  return { system, user };
}
