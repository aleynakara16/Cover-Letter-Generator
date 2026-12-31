<div align="center">

<img src="public/icons/icon128.png" alt="easyCover Logo" width="64" height="64" />

# easyCover — AI Cover Letter Generator

**A serverless Chrome Extension (Manifest V3) that generates tailored, ready-to-send cover letters directly from any job posting inside Chrome's Side Panel.**

![Chrome Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Gemini-@google/genai-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/generator.png" alt="easyCover Generator Side Panel" width="100%" />
      <br />
      <sub><strong>Generate</strong> — Capture job details, upload resume &amp; choose tone</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/history.png" alt="easyCover Local History" width="100%" />
      <br />
      <sub><strong>History</strong> — Reopen, copy, or export recent letters</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/settings.png" alt="easyCover Settings & API Key" width="100%" />
      <br />
      <sub><strong>Settings</strong> — BYOK Gemini API key, model &amp; theme</sub>
    </td>
  </tr>
</table>

---

## Features

- **Native Chrome Side Panel** — Open easyCover alongside any job listing without switching tabs or losing context.
- **One-Click Job Capture (`Get from Page`)** — Extracts job descriptions automatically from **LinkedIn**, **Indeed**, **Greenhouse**, **Lever**, **Ashby**, and **Kariyer.net**, with smart fallback to highlighted text or page content (cleaned and capped at 6,000 characters).
- **Bring Your Own Gemini API Key** — Powered by the official `@google/genai` SDK (`client.interactions.create`) with real-time token streaming, `AbortController` stop support, `store: false` privacy mode, and built-in connection testing. Defaults to `gemini-helium` with selectable models in Settings.
- **Saved Resume (PDF or Text)** — Upload a PDF (parsed 100% locally via a bundled `pdfjs-dist` worker — up to 10 MB / 15 pages / 20,000 chars) or paste your resume once. Automatically saved in `chrome.storage.local` for future applications.
- **4 Writing Tones & Auto-Language Matching** — Switch between **Professional**, **Startup**, **Friendly**, and **Confident**. Automatically writes in the same language as the job posting while grounding every claim strictly in your resume.
- **Editable Output & Unicode PDF Export** — Edit the generated letter inline with a live word counter, copy in one click, regenerate, or download as PDF (with full Turkish and Unicode character support).
- **Local History & Theme Modes** — Keeps your last 8 generated letters locally in Chrome with one-click reload/delete, plus **System / Light / Dark** themes.

---

## Quick Start

### 1. Build from Source

Requires **Node.js 20+** and **npm**.

```bash
git clone https://github.com/aleynakara16/Cover-Letter-Generator.git
cd Cover-Letter-Generator
npm install && npm run build
```

This creates the ready-to-load Chrome extension package inside `dist/` (including `manifest.json`, `background.js`, `sidepanel.html`, bundled `pdf.worker.min.mjs`, and icons).

### 2. Install in Chrome (`Load unpacked`)

1. Open Chrome and go to `chrome://extensions`.
2. Toggle **Developer mode** ON (top-right corner).
3. Click **Load unpacked**.
4. Select the generated `dist/` folder inside this repository.
5. Pin **easyCover** in the Chrome toolbar and click its icon on any job page to open the Side Panel.

### 3. Add Your Gemini API Key

1. Create a free API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Open the **easyCover** Side Panel and go to the **Settings** tab (opens automatically on first launch).
3. Paste your key into `GOOGLE_GENERATIVE_AI_API_KEY` (saves automatically to `chrome.storage.local`).
4. Click **Test Connection** to verify, then click **Save & Continue**.

---

## Development Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Build the production Chrome extension into `dist/` |
| `npm run dev` | Start Vite dev server for fast UI preview |
| `npm run typecheck` | Run strict TypeScript checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the codebase |

---

## Project Structure

```text
├── public/
│   ├── manifest.json          # Chrome Manifest V3 configuration
│   └── icons/                 # Extension icons (16, 48, 128 px)
├── docs/
│   └── screenshots/           # README screenshots (excluded from dist/)
├── sidepanel.html             # Side Panel HTML entry point
├── vite.config.ts             # Multi-entry Vite build + local PDF worker bundler
└── src/
    ├── background/            # MV3 service worker (opens Side Panel on click)
    ├── sidepanel/             # Main React application & tab navigation
    ├── components/
    │   ├── cover-letter/      # Form, output editor, PDF upload, tone selector
    │   ├── history/           # Recent local cover letter history
    │   ├── settings/          # API key, model & theme settings
    │   ├── shared/            # Reusable input/copy/empty-state components
    │   └── ui/                # Base UI + Tailwind CSS primitives
    ├── hooks/                 # Streaming, theme, clipboard & textarea hooks
    ├── lib/
    │   ├── gemini.ts          # @google/genai Interactions streaming client
    │   ├── prompts.ts         # Prompt-injection safe cover letter prompt rules
    │   ├── page-extractor.ts  # Active-tab job scraper (LinkedIn, Indeed, etc.)
    │   ├── pdf-extract.ts     # Offline local-worker PDF text extraction
    │   ├── pdf.ts             # Unicode / Turkish-safe PDF export
    │   ├── storage.ts         # Typed chrome.storage.local persistence
    │   ├── schemas.ts         # Zod validation schemas & length limits
    │   └── types.ts           # Shared TypeScript interfaces & model presets
    └── styles/                # Tailwind CSS v4 theme tokens
```

---

## Privacy & Security

- **Serverless & Zero Telemetry**: There is no backend server, database, analytics, or third-party tracking.
- **Local-Only Storage**: Your Gemini API key, saved resume, preferences, and recent history stay strictly in your browser's `chrome.storage.local` (never synced to the cloud or bundled into the build).
- **Direct Gemini API Calls (`store: false`)**: Requests go directly from your browser over HTTPS to `https://generativelanguage.googleapis.com` with `store: false` so your resume and cover letters are not stored server-side.
- **Strict MV3 CSP & Offline PDF Parsing**: No external scripts or CDN workers are loaded; `pdf.worker.min.mjs` is bundled locally inside the extension package.
