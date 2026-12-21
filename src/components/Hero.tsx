"use client";

import { AnimatePresence } from "framer-motion";
import Script from "next/script";
import { Fragment, useState, type CSSProperties } from "react";
import Image from "next/image";
import { BadgeCheck, Download, Eye, Mail, MapPin, Trophy } from "lucide-react";
import HeroPortrait from "./HeroPortrait";
import AiCover from "./AiCover";
import ToolsPanel from "./ToolsPanel";
import CountUp from "./ui/CountUp";
import ResumePreview from "./ResumePreview";
import { credly, hero, links } from "@/lib/content";

/** Intro stagger slot (see `data-intro` in globals.css). */
const D = (n: number) => ({ "--d": n }) as CSSProperties;

// Credly's public badge embed: embed.js swaps each div for a 150x270 iframe.
// Shown whole, never cropped.
function CredlyBadge({ badgeId }: { badgeId: string }) {
  return (
    <div className="badge-card">
      <span className="font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-[#0d22ee]">
        Verified credential
      </span>
      <div
        className="min-h-[270px] w-[150px]"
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
 * a one-sentence pitch, the resume, the Credly badges at full size, and the
 * certifications floating round the portrait. Then four numbers on a dark
 * band and the tools panel, Claude first.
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

      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
        <AiCover />

        <div className="grid grid-cols-[1fr_0.95fr] items-center gap-x-4 sm:gap-x-8 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-x-14">
          <div className="col-start-1 row-start-1 lg:self-end">
            <p data-intro="wipe" style={D(0)} className="eyebrow-pill">
              <span aria-hidden className="eyebrow-dot" />
              {hero.role}
            </p>
            <h1 id="hero-name" className="mt-4 font-sans font-extrabold leading-[0.98] tracking-[-0.045em] text-fg lg:mt-6">
              <span className="block" style={{ fontSize: "clamp(2.1rem, 9vw, 5.2rem)" }}>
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

          {/* the arch portrait, full size, with the credentials floating round it */}
          <div
            data-intro="arch"
            className="relative col-start-2 row-start-1 aspect-[5/7] w-full max-w-[460px] justify-self-end lg:row-span-2"
          >
            <HeroPortrait />
            <a
              href={credly.claude}
              target="_blank"
              rel="noopener noreferrer"
              className="float-chip left-[-6%] top-[16%] hidden sm:inline-flex"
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
            <span
              className="float-chip right-[-4%] top-[48%] hidden sm:inline-flex"
              style={{ "--fd": "-2s" } as CSSProperties}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-ink">
                <Trophy size={18} strokeWidth={2.2} aria-hidden />
              </span>
              <span>
                <small>phData</small>
                <strong>Innovation Award</strong>
              </span>
            </span>
            <a
              href={credly.psm}
              target="_blank"
              rel="noopener noreferrer"
              className="float-chip bottom-[10%] left-[2%] hidden sm:inline-flex"
              style={{ "--fd": "-4s" } as CSSProperties}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0d22ee] text-white">
                <BadgeCheck size={18} strokeWidth={2.2} aria-hidden />
              </span>
              <span>
                <small>Scrum.org</small>
                <strong>PSM I certified</strong>
              </span>
            </a>
          </div>

          <div className="col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2">
            <p
              data-intro="enter"
              style={D(4)}
              className="mt-5 max-w-[620px] text-[17px] leading-[1.55] text-fg/75 sm:text-[21px]"
            >
              {hero.pitch}
            </p>

            <div data-intro="enter" style={D(5)} className="mt-7 flex flex-wrap items-center gap-3">
              <a href={links.resume} download={links.resumeFile} className="btn btn-primary">
                Download resume
                <span className="btn-bubble">
                  <Download size={16} strokeWidth={2.4} aria-hidden />
                </span>
              </a>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-haspopup="dialog"
                aria-label="Preview my resume"
                className="btn btn-secondary"
              >
                <Eye size={16} aria-hidden className="btn-icon" /> Preview
              </button>
              <a href={links.email} className="btn btn-secondary">
                <Mail size={16} aria-hidden className="btn-icon btn-icon-right" /> Email me
              </a>
            </div>

            <div data-intro="enter" style={D(6)} className="mt-7">
              <p className="flex items-center gap-2 font-heading text-[11px] font-bold uppercase tracking-[0.16em] text-fg/55">
                <MapPin size={13} aria-hidden /> {links.location} · My certification credentials via Credly
              </p>
              <div className="mt-3 flex flex-wrap items-start gap-3">
                <CredlyBadge badgeId="a388e87c-806c-4686-ad52-6b0703386abe" />
                <CredlyBadge badgeId="dbedad99-3dcb-4d10-b727-53574049235d" />
              </div>
            </div>
          </div>
        </div>

        {/* the four numbers, from the resume, on a dark band */}
        <dl
          data-intro="enter"
          style={D(7)}
          className="relative mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] bg-white/10 sm:grid-cols-4"
          aria-label="At a glance"
        >
          {hero.stats.map((s, i) => (
            <div key={s.label} className="flex flex-col-reverse justify-end bg-ink px-5 py-6 sm:px-7 sm:py-8">
              <dt className="mt-2 max-w-[18ch] text-[13.5px] leading-snug text-white/65">{s.label}</dt>
              <dd className="font-heading text-[38px] font-bold leading-none tracking-[-0.03em] text-lime sm:text-[48px]">
                <CountUp value={s.value} delay={650 + i * 120} />
              </dd>
            </div>
          ))}
        </dl>

        {/* the tools, Claude first, right under the hero as before */}
        <div className="mt-6">
          <ToolsPanel />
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
