import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "easyCover — Tailored AI Cover Letter Generator",
    template: "%s · easyCover",
  },
  description:
    "Generate concise, tailored, ready-to-send cover letters from your resume and any job description using Google Gemini — with PDF import, live streaming, and instant PDF export.",
  keywords: [
    "AI cover letter generator",
    "cover letter builder",
    "Gemini AI cover letter",
    "job application assistant",
    "resume to cover letter",
  ],
  authors: [{ name: "easyCover" }],
  icons: {
    icon: "/icon",
    apple: "/apple-icon",
  },
  openGraph: {
    title: "easyCover — Tailored AI Cover Letter Generator",
    description:
      "Paste a job description and your resume to generate a tailored, ready-to-send cover letter in seconds.",
    url: siteUrl,
    siteName: "easyCover",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "easyCover — Tailored AI Cover Letter Generator",
    description:
      "Paste a job description and your resume to generate a tailored, ready-to-send cover letter in seconds.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delay={150}>
            {children}
            <Toaster position="bottom-right" richColors closeButton />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
