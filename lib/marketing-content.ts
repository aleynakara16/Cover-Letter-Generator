import {
  FileText,
  Target,
  Wand2,
  MessagesSquare,
  ListChecks,
  Sparkles,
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
    title: "AI Cover Letters",
    description:
      "Generate a tailored, ready-to-send cover letter from your resume and any job description in seconds.",
  },
  {
    icon: Target,
    title: "ATS Match Score",
    description:
      "See exactly how your resume scores against a job description the way applicant tracking systems do.",
  },
  {
    icon: ListChecks,
    title: "Missing Keywords",
    description:
      "Instantly surface the skills and keywords recruiters expect that your resume is missing.",
  },
  {
    icon: Wand2,
    title: "Resume Bullet Optimizer",
    description:
      "Turn flat, task-based bullet points into achievement-focused, ATS-optimized lines.",
  },
  {
    icon: MessagesSquare,
    title: "Interview Prep",
    description:
      "Get likely technical, behavioral, and HR questions with suggested answers built for the role.",
  },
  {
    icon: Sparkles,
    title: "One Unified Workspace",
    description:
      "Every step of your application — writing, scoring, optimizing, prepping — lives in one interface.",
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
    title: "Paste your resume & the job description",
    description:
      "Drop in your existing resume and the job posting you're applying to. No uploads, no formatting headaches.",
  },
  {
    step: "02",
    title: "Pick a tool and a tone",
    description:
      "Choose cover letter, ATS analysis, bullet optimization, or interview prep — and a tone that matches you.",
  },
  {
    step: "03",
    title: "Get a polished result instantly",
    description:
      "Watch your output stream in real time, then copy, download, or refine it until it's ready to send.",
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
      "The ATS analyzer told me exactly which keywords I was missing. My callback rate roughly doubled after I applied the fixes.",
    name: "Marcus Chen",
    role: "Data Analyst",
    initials: "MC",
  },
  {
    quote:
      "Interview prep with tailored questions for the actual JD felt like having a recruiter friend walk me through it beforehand.",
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
    question: "Is easyCover really free?",
    answer:
      "Yes. Every tool is free to use, with no account, sign-up, or credit card required — just open the dashboard and start.",
  },
  {
    question: "Does easyCover store my resume or job descriptions?",
    answer:
      "Your generations are stored locally in your own browser's history so you can revisit them. Nothing is uploaded to an account or shared with third parties.",
  },
  {
    question: "Will the AI make up experience I don't have?",
    answer:
      "No. easyCover is instructed to only use information present in your resume. It won't fabricate employers, titles, or metrics.",
  },
  {
    question: "Can I use easyCover for any industry?",
    answer:
      "Yes. Every tool adapts to the job description you provide, whether you're applying for engineering, design, sales, or operations roles.",
  },
  {
    question: "What's the difference between the tones?",
    answer:
      "Professional is formal and corporate, Startup is energetic and direct, Friendly is warm and conversational, and Confident leans on strong, achievement-led language.",
  },
];
