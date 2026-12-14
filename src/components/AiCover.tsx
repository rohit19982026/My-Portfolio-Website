"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * A cover that drops in from the top of the hero a moment after the page
 * loads and points visitors to the live AI demos. It stays still for
 * reduced motion.
 */
export default function AiCover() {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href="#pm-demo"
      initial={reduce ? false : { y: -36, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: reduce ? 0 : 1.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="group relative z-20 mb-7 flex items-center gap-3 rounded-2xl border border-fg/15 bg-card p-3 pr-4 shadow-[0_18px_40px_-26px_rgba(40,30,120,0.55)] transition-colors hover:border-accent/60 sm:gap-4 sm:p-4 sm:pr-5 lg:mb-9"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-lime text-ink sm:h-12 sm:w-12">
        <Sparkles size={22} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[15px] font-bold leading-tight text-fg sm:text-[17px]">
          See my AI work
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-fg/65 sm:text-[14px]">
          How I run program and project management with AI. It turns project stats into smarter planning.
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-2 rounded-pill bg-fg px-3.5 py-2 font-heading text-[12px] font-bold text-surface sm:px-4 sm:text-[13px]">
        <span className="hidden sm:inline">Open the live demos</span>
        <span className="sm:hidden">Demos</span>
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </motion.a>
  );
}
