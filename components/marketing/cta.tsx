"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="px-6 py-24 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-foreground px-8 py-16 text-center sm:px-16"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.35),transparent_55%)]" />
        <div className="relative">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-background sm:text-4xl">
            Land your next job faster with AI.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-balance text-background/70">
            Join job seekers who are applying smarter, not harder. It&apos;s
            free and there&apos;s nothing to sign up for.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-8 h-11 gap-2 px-6 text-[15px]"
            render={<Link href="/dashboard" />}
            nativeButton={false}
          >
            Start Free
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
