"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/shared/section-heading";
import { HOW_IT_WORKS } from "@/lib/marketing-content";

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-border/60 bg-muted/30 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="How it Works"
          title="From blank page to submitted in three steps"
        />

        <div className="relative mt-16 grid gap-10 sm:grid-cols-3">
          <div className="pointer-events-none absolute top-6 left-0 hidden h-px w-full bg-border sm:block" />
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative flex flex-col items-start"
            >
              <div className="relative z-10 mb-5 flex size-12 items-center justify-center rounded-full border border-border bg-card font-mono text-sm font-semibold text-foreground shadow-sm">
                {item.step}
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
