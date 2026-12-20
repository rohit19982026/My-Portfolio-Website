"use client";

import { AnimatePresence } from "framer-motion";
import { useState, type CSSProperties } from "react";
import { BadgeCheck, Download, Eye, Mail, MapPin } from "lucide-react";
import HeroPortrait from "./HeroPortrait";
import ResumePreview from "./ResumePreview";
import { credentials, hero, links } from "@/lib/content";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as CSSProperties;

/*
 * The first screen answers what a hiring manager asks first, in order:
 * who is this, at what level, why them, and what do I do next. Name, role,
 * a one-sentence pitch, four numbers from the resume and the resume itself,
 * all above the fold on a laptop.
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

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:pt-14">
        <div className="grid items-center gap-x-12 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            <div className="flex items-center gap-4">
              {/* phones and tablets: a small portrait beside the role line */}
              <div data-intro="arch" className="relative aspect-[5/7] w-[68px] shrink-0 sm:w-[84px] lg:hidden">
                <HeroPortrait />
              </div>
              <p
                data-intro="wipe"
                style={D(0)}
                className="font-heading text-[12px] font-bold uppercase tracking-[0.16em] text-accent sm:text-[13px]"
              >
                {hero.role}
              </p>
            </div>

            <h1 id="hero-name" className="mt-4 font-sans font-extrabold leading-[1.02] tracking-[-0.04em] text-fg lg:mt-5">
              <span className="intro-line" style={{ fontSize: "clamp(2.5rem, 7vw, 4.6rem)" }}>
                <span data-intro="rise" style={D(1)}>
                  {hero.name}
                  <span data-intro="stamp" style={D(4)} className="text-lime">
                    .
                  </span>
                </span>
              </span>
            </h1>

            <p
              data-intro="wipe"
              style={D(3)}
              className="mt-5 max-w-[620px] text-[18px] leading-[1.55] text-fg/75 sm:text-[21px]"
            >
              {hero.pitch}
            </p>

            <div data-intro="wipe" style={D(5)} className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={links.resume}
                download={links.resumeFile}
                className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-lime px-6 font-heading text-[14px] font-bold text-ink transition hover:brightness-95 motion-safe:hover:-translate-y-0.5"
              >
                <Download size={16} aria-hidden /> Download resume
              </a>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-haspopup="dialog"
                aria-label="Preview my resume"
                className="inline-flex min-h-12 items-center gap-2 rounded-pill border-2 border-fg/20 px-5 font-heading text-[14px] font-bold text-fg transition hover:border-accent hover:text-accent"
              >
                <Eye size={16} aria-hidden /> Preview
              </button>
              <a
                href={links.email}
                className="inline-flex min-h-12 items-center gap-2 rounded-pill border-2 border-fg/20 px-5 font-heading text-[14px] font-bold text-fg transition hover:border-accent hover:text-accent"
              >
                <Mail size={16} aria-hidden /> Email me
              </a>
            </div>

            <ul
              data-intro="wipe"
              style={D(6)}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-fg/65"
              aria-label="Certifications and location"
            >
              {credentials.certs.map((c) => (
                <li key={c.name} className="inline-flex items-center gap-1.5">
                  <BadgeCheck size={15} className="text-accent" aria-hidden />
                  {c.href ? (
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-fg/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                    >
                      {c.short}
                    </a>
                  ) : (
                    c.short
                  )}
                </li>
              ))}
              <li className="inline-flex items-center gap-1.5">
                <MapPin size={15} className="text-fg/45" aria-hidden />
                {links.location}
              </li>
            </ul>
          </div>

          {/* laptops and up: the arch portrait */}
          <div data-intro="arch" className="relative hidden aspect-[5/7] w-full max-w-[340px] justify-self-end lg:block">
            <HeroPortrait />
          </div>
        </div>

        {/* the four numbers, from the resume */}
        <dl className="mt-10 grid grid-cols-2 overflow-hidden rounded-2xl border border-card-border bg-surface sm:mt-12 lg:grid-cols-4">
          {hero.stats.map((s, i) => (
            <div
              key={s.label}
              data-intro="wipe"
              style={D(7 + i)}
              className={`flex flex-col-reverse justify-end p-5 sm:p-6 ${i % 2 === 1 ? "border-l border-card-border" : ""} ${
                i > 1 ? "border-t border-card-border lg:border-t-0" : ""
              } ${i === 2 ? "lg:border-l" : ""}`}
            >
              <dt className="mt-2 text-[13.5px] leading-snug text-fg/65 sm:text-[14.5px]">{s.label}</dt>
              <dd className="font-heading text-[32px] font-bold leading-none tracking-tight text-fg sm:text-[42px]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <AnimatePresence>
        {previewOpen && (
          <ResumePreview onClose={() => setPreviewOpen(false)} pdfHref={links.resume} downloadName={links.resumeFile} />
        )}
      </AnimatePresence>
    </section>
  );
}
