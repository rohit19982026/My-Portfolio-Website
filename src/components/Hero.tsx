"use client";

import { AnimatePresence } from "framer-motion";
import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { ArrowRight, Eye, Mail, Trophy } from "lucide-react";
import HeroPortrait from "./HeroPortrait";
import ResumePreview from "./ResumePreview";
import { credly, hero, links } from "@/lib/content";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as CSSProperties;

/*
 * The first screen: name, what he does for you in one line, and three ways
 * forward. Kept short so the video right below the photo starts on the first
 * screen on a laptop.
 */
export default function Hero() {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <section
      aria-labelledby="hero-name"
      className="relative overflow-hidden"
      style={{ background: "var(--color-surface-alt)" }}
    >
      {/* faint dot texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(140,160,255,0.16) 1px, transparent 1.6px)",
          backgroundSize: "26px 26px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
        <div className="grid grid-cols-[1fr_38%] items-center gap-x-4 sm:grid-cols-[1fr_300px] sm:gap-x-10 lg:grid-cols-[1fr_340px] lg:gap-x-16">
          <h1 id="hero-name" className="col-start-1 row-start-1 lg:self-end">
            <span data-intro="wipe" style={D(0)} className="block font-sans text-[24px] font-extrabold leading-tight tracking-[-0.03em] text-fg sm:text-[28px]">
              {hero.name}
            </span>
            <span className="mt-1 block font-heading text-[14px] font-semibold leading-snug text-accent sm:text-[16px]">
              {hero.role}
            </span>
          </h1>

          {/* the arch portrait, with two credentials floating beside it */}
          <div
            data-intro="arch"
            className="relative col-start-2 row-start-1 aspect-[5/6] w-full sm:row-span-2 lg:aspect-[5/6.2]"
          >
            <HeroPortrait />
            <a
              href={credly.claude}
              target="_blank"
              rel="noopener noreferrer"
              className="float-chip bottom-[21%] left-[-12%]"
              style={{ "--fd": "0s" } as CSSProperties}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f1ea]">
                <Image src="/tools/claude.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
              </span>
              <span>
                <small>Anthropic</small>
                <strong>Claude Certified Architect</strong>
              </span>
            </a>
            <span className="float-chip bottom-[4%] right-[-3%]" style={{ "--fd": "-2s" } as CSSProperties}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-ink">
                <Trophy size={18} strokeWidth={2.2} aria-hidden />
              </span>
              <span>
                <small>phData</small>
                <strong>AI Champion Award</strong>
              </span>
            </span>
          </div>

          <div className="col-span-2 mt-5 sm:col-span-1 sm:col-start-1 sm:row-start-2 sm:mt-4 sm:self-start">
            <p
              data-intro="enter"
              style={{ ...D(2), fontSize: "clamp(2rem, 4.1vw, 3.4rem)" }}
              className="text-balance font-sans font-extrabold leading-[1.08] tracking-[-0.045em] text-fg"
            >
              <span className="block">{hero.headline[0]}</span>{" "}
              <span className="title-mark">{hero.headline[1]}</span>
            </p>
            <p data-intro="enter" style={D(4)} className="mt-4 max-w-[520px] text-[16px] leading-[1.5] text-fg/75 sm:text-[18px]">
              {hero.pitch}
            </p>

            <div data-intro="enter" style={D(5)} className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#pm-demo" className="btn btn-primary">
                Try the live demo
                <span className="btn-bubble">
                  <ArrowRight size={16} strokeWidth={2.4} aria-hidden />
                </span>
              </a>
              <a href={links.email} className="btn btn-secondary">
                <Mail size={16} aria-hidden className="btn-icon" /> Email me
              </a>
              {/* phones keep to two buttons; the resume is in the menu and in Background */}
              <span className="max-sm:hidden">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  aria-haspopup="dialog"
                  aria-label="Preview my resume"
                  className="btn btn-secondary"
                >
                  <Eye size={16} aria-hidden className="btn-icon" /> Resume
                </button>
              </span>
            </div>
          </div>
        </div>

        {/* VIDEO SLOT: <HookVideo /> goes here, full container width. */}
      </div>

      <AnimatePresence>
        {previewOpen && (
          <ResumePreview onClose={() => setPreviewOpen(false)} pdfHref={links.resume} downloadName={links.resumeFile} />
        )}
      </AnimatePresence>
    </section>
  );
}
