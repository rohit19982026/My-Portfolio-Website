"use client";

import { AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, BadgeCheck, Download, Eye, Trophy } from "lucide-react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import ResumePreview from "./ResumePreview";
import { background as bg, links } from "@/lib/content";

/*
 * The facts a recruiter checks, once and briefly: two jobs, the certificates
 * with their proof links, the award, and the tools. The full history is in the
 * resume, one click away.
 */
export default function Background() {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <section id="background" aria-labelledby="background-title" className="bg-surface py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="background-title" eyebrow={bg.eyebrow} title={bg.title} highlight={bg.highlight} />

        <Reveal className="mt-8 grid gap-4 md:grid-cols-2 md:gap-5">
          <div className="rounded-[1.6rem] border border-card-border bg-surface-alt p-6">
            <ul className="space-y-5">
              {bg.roles.map((r) => (
                <li key={r.title}>
                  <p className="font-heading text-[13.5px] font-semibold text-accent">{r.period}</p>
                  <h3 className="mt-0.5 font-sans text-[18px] font-bold leading-snug tracking-[-0.015em] text-fg">{r.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-fg/70">{r.line}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => setPreviewOpen(true)} aria-haspopup="dialog" className="btn btn-secondary">
                <Eye size={16} aria-hidden className="btn-icon" /> Preview resume
              </button>
              <a href={links.resume} download={links.resumeFile} className="btn btn-secondary">
                <Download size={16} aria-hidden className="btn-icon btn-icon-down" /> Download
              </a>
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-card-border bg-surface-alt p-6">
            <ul className="divide-y divide-card-border">
              {bg.certs.map((c) => (
                <li key={c.name} className="flex items-start gap-3 py-3 first:pt-0">
                  <BadgeCheck size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <p className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-fg">
                    {c.name}
                    <span className="block text-[14px] font-normal text-fg/65">{c.issuer}</span>
                  </p>
                  {c.href && (
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify ${c.name} on Credly (opens in a new tab)`}
                      className="-my-2 inline-flex min-h-11 items-center gap-1 font-heading text-[14px] font-bold text-accent"
                    >
                      <span className="ulink">Verify</span>
                      <ArrowUpRight size={15} aria-hidden />
                    </a>
                  )}
                </li>
              ))}
              <li className="flex items-start gap-3 py-3">
                <Trophy size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                <p className="text-[15px] font-semibold leading-snug text-fg">
                  {bg.award.name}
                  <span className="block text-[14px] font-normal text-fg/65">{bg.award.issuer}</span>
                </p>
              </li>
            </ul>
            <p className="border-t border-card-border pt-3 text-[14px] leading-relaxed text-fg/65">{bg.education}</p>
          </div>
        </Reveal>

        {/* a fixed light panel in both themes, so the logos keep their own backgrounds */}
        <Reveal className="mt-4 rounded-[1.6rem] border border-card-border bg-[#fffefd] p-5 text-ink sm:p-6 md:mt-5">
          <ul className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-8" aria-label="Tools I use">
            {bg.tools.map((t) => (
              <li key={t.name} className="flex flex-col items-center gap-1.5 text-center">
                <Image src={t.src} alt="" width={112} height={112} sizes="48px" className="h-12 w-12 select-none rounded-xl" />
                <span className="text-[13px] font-medium leading-tight">{t.name}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-black/10 pt-3 text-center text-[14px] text-[#5f6477]">My programs run on {bg.platforms}.</p>
        </Reveal>
      </div>

      <AnimatePresence>
        {previewOpen && (
          <ResumePreview onClose={() => setPreviewOpen(false)} pdfHref={links.resume} downloadName={links.resumeFile} />
        )}
      </AnimatePresence>
    </section>
  );
}
