"use client";

import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { experience } from "@/lib/content";
import { useReducedMotion } from "@/lib/useReducedMotion";

type Role = (typeof experience.roles)[number];

function RoleBlock({ role }: { role: Role }) {
  return (
    <article className="relative grid gap-6 pl-8 sm:pl-10 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-12">
      {/* the dot on the rail */}
      <span
        aria-hidden
        className={`absolute left-0 top-1.5 h-[15px] w-[15px] -translate-x-[7px] rounded-full border-[3px] ${
          role.current ? "border-accent bg-lime" : "border-fg/30 bg-surface"
        }`}
      />

      <header className="lg:sticky lg:top-24 lg:self-start">
        <p className="flex flex-wrap items-center gap-2 font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-fg/55">
          {role.period}
          <span aria-hidden>·</span>
          <span>{role.tenure}</span>
          {role.current && (
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-accent">Current</span>
          )}
        </p>
        <h3 className="mt-2 font-sans text-[22px] font-extrabold leading-tight tracking-[-0.025em] text-fg sm:text-[26px]">
          {role.title}
        </h3>
        <p className="mt-1.5 text-[15px] font-semibold text-fg/70">
          {role.org} <span className="font-normal text-fg/50">· {role.place}</span>
        </p>
      </header>

      <div className="space-y-6">
        {role.groups.map((g, gi) => (
          <Reveal key={g.name} delay={gi * 60}>
            {role.groups.length > 1 && (
              <h4 className="font-heading text-[12px] font-bold uppercase tracking-[0.14em] text-accent">{g.name}</h4>
            )}
            <ul className={`${role.groups.length > 1 ? "mt-2.5" : ""} space-y-2.5`}>
              {g.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15.5px] leading-relaxed text-fg/80 sm:text-[16px]">
                  <span aria-hidden className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-fg/35" />
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </article>
  );
}

export default function Experience() {
  const railRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  // the rail fills as the reader moves down the roles
  const { scrollYProgress } = useScroll({ target: railRef, offset: ["start 70%", "end 60%"] });

  return (
    <section id="experience" aria-labelledby="experience-title" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="experience-title" eyebrow={experience.eyebrow} title={experience.title} />

        <div ref={railRef} className="relative mt-12 space-y-14 sm:space-y-16">
          <span aria-hidden className="absolute bottom-0 left-0 top-2 w-px bg-fg/15" />
          <motion.span
            aria-hidden
            className="absolute bottom-0 left-[-0.5px] top-2 w-[2px] origin-top bg-accent"
            style={{ scaleY: reduce ? 1 : scrollYProgress }}
          />
          {experience.roles.map((r) => (
            <RoleBlock key={r.org} role={r} />
          ))}
        </div>
      </div>
    </section>
  );
}
