import {
  FileText,
  FileUp,
  Sliders,
  Zap,
  Download,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const FEATURES: Feature[] = [
  {
    icon: FileText,
    title: "Tailored AI Cover Letters",
    description:
      "Connects your real resume achievements directly to the job description without inventing experience.",
  },
  {
    icon: FileUp,
    title: "Client-Side PDF Resume Import",
    description:
      "Upload your PDF resume and extract text directly in the browser — or paste plain text anytime.",
  },
  {
    icon: Sliders,
    title: "Four Distinct Tones",
    description:
      "Switch between Professional, Startup, Friendly, and Confident to match the company culture.",
  },
  {
    icon: Zap,
    title: "Real-Time Streaming",
    description:
      "Powered by Google Gemini with live token streaming, instant stop controls, and one-click regeneration.",
  },
  {
    icon: Download,
    title: "Edit, Copy & Export PDF",
    description:
      "Fine-tune the generated letter right in the editor, copy with one click, or export cleanly to PDF.",
  },
  {
    icon: ShieldCheck,
    title: "No Account Required",
    description:
      "No sign-up, no database storage, and no tracking. Your resume is only used to generate your letter.",
  },
];

export interface Step {
  step: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS: Step[] = [
  {
    step: "01",
    title: "Add the job description & your resume",
    description:
      "Paste the job posting and either paste your resume text or upload your PDF resume directly in the browser.",
  },
  {
    step: "02",
    title: "Choose a tone that fits the role",
    description:
      "Pick Professional, Startup, Friendly, or Confident so the letter matches both your voice and the company.",
  },
  {
    step: "03",
    title: "Edit, copy, or download as PDF",
    description:
      "Watch your cover letter stream in real time, make any quick tweaks, then copy or export it ready to send.",
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I went from staring at a blank page for an hour to sending a tailored cover letter in five minutes. Landed two interviews the same week.",
    name: "Priya Nair",
    role: "Product Designer",
    initials: "PN",
  },
  {
    quote:
      "Uploading my PDF resume and switching between Professional and Startup tones saved me hours across twenty applications.",
    name: "Marcus Chen",
    role: "Data Analyst",
    initials: "MC",
  },
  {
    quote:
      "Clean, fast, and doesn't make up fake metrics. I just tweak a sentence or two and export straight to PDF.",
    name: "Sofia Ramirez",
    role: "Backend Engineer",
    initials: "SR",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Is easyCover free to use?",
    answer:
      "Yes. easyCover is open source and requires no account or sign-up. When self-hosting, you simply configure your own Google Gemini API key.",
  },
  {
    question: "Does easyCover store my resume or job descriptions?",
    answer:
      "No. easyCover has no database or user accounts. Your input is sent only to the Gemini API to generate your cover letter (with server-side interaction storage disabled) and is never saved by the app.",
  },
  {
    question: "Will the AI make up experience I don't have?",
    answer:
      "No. easyCover is instructed to only use information present in your resume and never fabricate employers, titles, dates, or metrics.",
  },
  {
    question: "Can I use easyCover in languages other than English?",
    answer:
      "Yes. The cover letter is automatically written in the same language as the job description you provide, and PDF export supports full Unicode characters.",
  },
  {
    question: "What's the difference between the tones?",
    answer:
      "Professional is formal and corporate, Startup is energetic and direct, Friendly is warm and conversational, and Confident leans on strong, achievement-led language.",
  },
];
