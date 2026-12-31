"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Target, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-20 pb-24 sm:pt-28 sm:pb-32">
      <div className="bg-grid pointer-events-none absolute inset-0 mask-fade-b opacity-[0.4] dark:opacity-[0.15]" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(closest-side,rgba(37,99,235,0.16),transparent)]"
        aria-hidden
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm"
        >
          <Sparkles className="size-3.5 text-accent" />
          Now generating with streaming AI responses
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-6xl"
        >
          Tailored cover letters in seconds.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground sm:text-xl"
        >
          Paste a job description and your resume — or upload a PDF — to
          generate a grounded, ready-to-send cover letter powered by Google
          Gemini.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            className="h-11 gap-2 px-6 text-[15px]"
            render={<Link href="/dashboard" />}
            nativeButton={false}
          >
            Start Free
            <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-11 gap-2 px-6 text-[15px]"
            render={<a href="#how-it-works" />}
            nativeButton={false}
          >
            See How it Works
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-5 text-xs text-muted-foreground"
        >
          No sign-up required · Completely free to use
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto mt-20 max-w-4xl"
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/5">
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
            <span className="size-2.5 rounded-full bg-destructive/40" />
            <span className="size-2.5 rounded-full bg-[oklch(0.769_0.188_70.08)]/40" />
            <span className="size-2.5 rounded-full bg-success/40" />
            <span className="ml-3 text-xs font-medium text-muted-foreground">
              easyCover — Cover Letter
            </span>
          </div>
          <div className="grid gap-px bg-border sm:grid-cols-5">
            <div className="col-span-2 space-y-3 bg-card p-5">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <FileText className="size-3.5" /> Job Description
              </div>
              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-muted" />
                <div className="h-2 w-5/6 rounded-full bg-muted" />
                <div className="h-2 w-full rounded-full bg-muted" />
                <div className="h-2 w-2/3 rounded-full bg-muted" />
              </div>
              <div className="flex items-center gap-2 pt-3 text-xs font-medium text-muted-foreground">
                <Target className="size-3.5" /> Tone: Confident
              </div>
            </div>
            <div className="col-span-3 space-y-2.5 bg-card p-5">
              {[100, 96, 88, 92, 60].map((w, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.9 + i * 0.12, duration: 0.4 }}
                  className="h-2.5 rounded-full bg-gradient-to-r from-foreground/80 to-foreground/40"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
