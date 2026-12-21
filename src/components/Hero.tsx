"use client";

import { AnimatePresence } from "framer-motion";
import Script from "next/script";
import { Fragment, useState, type CSSProperties } from "react";
import { BadgeCheck, Download, Eye, Mail, MapPin } from "lucide-react";
import HeroPortrait from "./HeroPortrait";
import CountUp from "./ui/CountUp";
import ResumePreview from "./ResumePreview";
import { credentials, hero, links } from "@/lib/content";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as CSSProperties;

// Credly's public badge embed: embed.js swaps each div for a 150x270 iframe.
function CredlyBadge({ badgeId }: { badgeId: string }) {
  return (
    <div className="credly-badge h-[236px] w-[150px] shrink-0 overflow-hidden rounded-2xl border border-card-border bg-white shadow-[0_14px_30px_-22px_rgba(13,13,15,0.45)] transition-transform duration-300 motion-safe:hover:-translate-y-1">
      <div
        data-iframe-width="150"
        data-iframe-height="270"
        data-share-badge-id={badgeId}
        data-share-badge-host="https://www.credly.com"
      />
    </div>
  );
}

/*
 * The first screen answers what a hiring manager asks first, in order:
 * who is this, at what level, why them, and what do I do next. Name, role,
 * a one-sentence pitch, four numbers from the resume and the resume itself,
 * all above the fold on a laptop. The Credly badges sit just below, full size.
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
        <div className="grid grid-cols-[1fr_0.95fr] items-center gap-x-4 sm:gap-x-8 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-x-14">
          <div className="col-start-1 row-start-1 lg:self-end">
            <p
              data-intro="wipe"
              style={D(0)}
              className="font-heading text-[15px] font-semibold text-accent sm:text-[16px]"
            >
              {hero.role}
            </p>
            <h1 id="hero-name" className="mt-3 font-sans font-extrabold leading-[1.02] tracking-[-0.04em] text-fg lg:mt-5">
              <span className="block" style={{ fontSize: "clamp(2rem, 8.5vw, 4.6rem)" }}>
                {hero.name.split(" ").map((word, w) => (
                  <Fragment key={word}>
                    {w > 0 && " "}
                    <span className="intro-word" style={{ "--w": w + 1 } as CSSProperties}>
                      {word}
                    </span>
                  </Fragment>
                ))}
                <span data-intro="stamp" style={D(8)} className="text-lime">
                  .
                </span>
              </span>
            </h1>
          </div>

          {/* the arch portrait, full size */}
          <div
            data-intro="arch"
            className="relative col-start-2 row-start-1 aspect-[5/7] w-full max-w-[460px] justify-self-end lg:row-span-2"
          >
            <HeroPortrait />
          </div>

          <div className="col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2">
            <p
              data-intro="enter"
              style={D(4)}
              className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-fg/75 sm:text-[21px]"
            >
              {hero.pitch}
            </p>

            {/* the four numbers, from the resume, on the first screen */}
            <dl
              data-intro="enter"
              style={D(5)}
              className="mt-8 grid max-w-[640px] grid-cols-2 gap-y-5 border-t border-card-border pt-5 sm:grid-cols-4"
            >
              {hero.stats.map((s, i) => (
                <div
                  key={s.label}
                  className={`flex flex-col-reverse justify-end pr-4 ${i % 2 ? "border-l border-card-border pl-4 sm:pl-5" : ""} ${i === 2 ? "border-card-border sm:border-l sm:pl-5" : ""}`}
                >
                  <dt className="mt-1.5 max-w-[15ch] text-[13px] leading-snug text-fg/60">{s.label}</dt>
                  <dd className="font-heading text-[30px] font-bold leading-none tracking-[-0.02em] text-fg sm:text-[34px]">
                    <CountUp value={s.value} delay={650 + i * 120} />
                  </dd>
                </div>
              ))}
            </dl>

            <div data-intro="enter" style={D(6)} className="mt-7 flex flex-wrap items-center gap-3">
              <a href={links.resume} download={links.resumeFile} className="btn btn-primary">
                <Download size={16} strokeWidth={2.4} aria-hidden className="btn-icon btn-icon-down" /> Download resume
              </a>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-haspopup="dialog"
                aria-label="Preview my resume"
                className="btn btn-secondary"
              >
                <Eye size={16} aria-hidden /> Preview
              </button>
              <a href={links.email} className="btn btn-secondary">
                <Mail size={16} aria-hidden className="btn-icon btn-icon-right" /> Email me
              </a>
            </div>

            <ul
              data-intro="enter"
              style={D(7)}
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
                      className="ulink"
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
        </div>

        {/* verified badges, full size, below the first screen */}
        <div className="mt-12 grid items-center gap-6 border-t border-card-border pt-8 sm:mt-14 md:grid-cols-[1fr_auto] md:gap-10">
          <div className="max-w-[440px]">
            <p className="font-heading text-[14px] font-semibold text-accent">Verified on Credly</p>
            <p className="mt-2 font-sans text-[22px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[26px]">
              Certified by Anthropic and Scrum.org.
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-fg/65">
              Claude Certified Architect and Professional Scrum Master. Click a badge to check it on Credly.
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-4">
            <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
            <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
          </div>
        </div>
      </div>

      <Script src="https://cdn.credly.com/assets/utilities/embed.js" strategy="lazyOnload" />

      <AnimatePresence>
        {previewOpen && (
          <ResumePreview onClose={() => setPreviewOpen(false)} pdfHref={links.resume} downloadName={links.resumeFile} />
        )}
      </AnimatePresence>
    </section>
  );
}
