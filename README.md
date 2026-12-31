# easyCover — AI Cover Letter Generator

easyCover is a Next.js web application that generates **concise, tailored, ready-to-send cover letters** from a job description and your resume using the official **Google Gemini API (`@google/genai`)**.

Each user brings their own `GOOGLE_GENERATIVE_AI_API_KEY`, with no account creation or database required.

## Features

- **Google Gemini Streaming (`@google/genai`)**: Uses the Interactions API with real-time token streaming, abort/stop controls, and `store: false` for privacy.
- **Client-Side PDF Resume Import**: Paste your resume or upload a PDF (text is extracted locally in the browser with `pdfjs-dist`).
- **4 Writing Tones**: Choose between **Professional**, **Startup**, **Friendly**, and **Confident**.
- **Automatic Language Matching**: Generates the cover letter in the same language as the job description.
- **Editable Output & Export**: Edit the generated cover letter directly in the UI, copy to clipboard, or download as PDF (with full Unicode / Turkish character support).
- **Production-Ready API**: Zod min/max validation, prompt-injection delimiters, sliding-window rate limiting with standard headers, security headers, and `/api/health` endpoint.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **AI SDK**: `@google/genai` (default model: `gemini-helium`)
- **UI**: Tailwind CSS v4, shadcn/ui, Lucide Icons, Framer Motion, Sonner
- **Validation & Forms**: Zod + React Hook Form
- **PDF**: `pdfjs-dist` (import) & `jspdf` + Unicode print fallback (export)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure your Gemini API key:**
   Copy `.env.example` to `.env.local` and add your own key from [Google AI Studio](https://aistudio.google.com/apikey):
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
   ```
   *(Optional)* You can override the model with `GEMINI_MODEL` and set `NEXT_PUBLIC_SITE_URL` for production metadata/sitemap URLs.

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser and click **Open Dashboard** (or go directly to `/dashboard`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## API Endpoints

- `POST /api/cover-letter` — Streams a tailored cover letter for `{ jobDescription, resume, tone }`.
- `GET /api/health` — Returns service status, whether an API key is configured, and the active model name.
