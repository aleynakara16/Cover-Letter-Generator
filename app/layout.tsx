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
    default: "easyCover — Land your next job faster with AI",
    template: "%s · easyCover",
  },
  description:
    "easyCover helps job seekers tailor every application with AI-generated cover letters, ATS scoring, resume optimization, and interview prep — all in one beautiful interface.",
  keywords: [
    "AI cover letter generator",
    "ATS resume checker",
    "resume optimizer",
    "interview prep AI",
    "job application assistant",
  ],
  authors: [{ name: "easyCover" }],
  icons: {
    icon: "/icon",
    apple: "/apple-icon",
  },
  openGraph: {
    title: "easyCover — Land your next job faster with AI",
    description:
      "Generate tailored cover letters, optimize your resume and increase your interview chances.",
    url: siteUrl,
    siteName: "easyCover",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "easyCover — Land your next job faster with AI",
    description:
      "Generate tailored cover letters, optimize your resume and increase your interview chances.",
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
