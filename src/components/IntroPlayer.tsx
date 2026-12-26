"use client";

import { Play, X } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { INTRO_CAPTIONS, INTRO_VIDEO, NAME } from "@/lib/content";
import LinkBar from "./LinkBar";

// A soft squircle: rounder than a rounded rectangle, with no straight edges.
const SHAPE = "M.5 0C.9545 0 1 .0455 1 .5C1 .9545 .9545 1 .5 1C.0455 1 0 .9545 0 .5C0 .0455 .0455 0 .5 0Z";
// The same bottom half with an open top, in a box 30% taller than the shape.
// It lets the head rise out of the top while the sides and bottom stay cut.
const POP_OUT = "M0 0H1V.6154C1 .965 .9545 1 .5 1C.0455 1 0 .965 0 .6154Z";
// The outline as a 100 x 125 drawing, starting at the top centre.
const OUTLINE =
  "M50 0C95.45 0 100 5.69 100 62.5C100 119.31 95.45 125 50 125C4.55 125 0 119.31 0 62.5C0 5.69 4.55 0 50 0Z";

type State = "idle" | "playing" | "paused";

/**
 * The intro video. It lives in the root layout, outside the pages, so it keeps
 * playing when the visitor opens another page. How it moves is in globals.css.
 */
export default function IntroPlayer() {
  const home = usePathname() === "/";
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("idle");
  const [progress, setProgress] = useState(0);
  const [caption, setCaption] = useState("");
  const [settled, setSettled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const open = state !== "idle";
  const docked = !home || settled;
  const hidden = docked && dismissed;

  const toggle = useCallback(() => {
    const el = video.current;
    if (!el) return;
    if (!el.paused) return el.pause();
    // Hidden, not disabled: the captions load and are drawn inside the shape below.
    if (el.textTracks[0]) el.textTracks[0].mode = "hidden";
    el.play().catch(() => setState("idle"));
  }, []);

  const reset = useCallback(() => {
    const el = video.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setState("idle");
    setProgress(0);
    setCaption("");
  }, []);

  useEffect(() => {
    if (!home) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const native = CSS.supports("animation-timeline: scroll()");
    const travel = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--travel"));
    let frame = 0;
    const update = () => {
      frame = 0;
      const done = Math.min(1, Math.max(0, window.scrollY / travel));
      setSettled(!wide.matches && done > 0.8);
      if (done === 0) setDismissed(false);
      if (native) return;
      for (const animation of root.current?.getAnimations({ subtree: true }) ?? []) {
        if (animation instanceof CSSAnimation) animation.currentTime = done * 1000;
      }
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [home]);

  useEffect(() => {
    const track = video.current?.textTracks[0];
    if (!track) return;
    const show = () => setCaption((track.activeCues?.[0] as VTTCue | undefined)?.text ?? "");
    track.addEventListener("cuechange", show);
    return () => track.removeEventListener("cuechange", show);
  }, []);

  return (
    <div ref={root} data-home={home || undefined}>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="intro-shape" clipPathUnits="objectBoundingBox">
          <path d={SHAPE} />
        </clipPath>
        <clipPath id="intro-pop" clipPathUnits="objectBoundingBox">
          <path d={POP_OUT} />
        </clipPath>
        <linearGradient id="intro-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.7" />
        </linearGradient>
      </svg>

      <div
        className="traveller"
        data-docked={docked || undefined}
        data-open={open || undefined}
        inert={hidden}
      >
        <div className={`grow relative h-full w-full ${hidden ? "opacity-0" : ""}`}>
          <div className="absolute inset-0 bg-linear-to-b from-[#dfe9f7] to-[#7fa5d6] [clip-path:url(#intro-shape)]">
            <video
              ref={video}
              src={INTRO_VIDEO}
              preload="none"
              playsInline
              aria-label={`${NAME}, intro video`}
              className={`h-full w-full object-cover transition-opacity duration-300 ${open ? "" : "opacity-0"}`}
              onPlay={() => setState("playing")}
              onPause={() => setState((s) => (s === "idle" ? s : "paused"))}
              onTimeUpdate={(e) => {
                const { currentTime, duration } = e.currentTarget;
                if (duration) setProgress(currentTime / duration);
              }}
              onEnded={reset}
            >
              <track kind="captions" src={INTRO_CAPTIONS} srcLang="en" label="English" />
            </video>
          </div>

          {/* Drawn before the photo, so the head passes in front of the rim. */}
          <svg viewBox="0 0 100 125" className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
            <path d={OUTLINE} fill="none" stroke="url(#intro-rim)" strokeWidth={docked ? 4 : 1.6} />
          </svg>

          <div
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[130%] transition-opacity duration-300 [clip-path:url(#intro-pop)] ${open ? "opacity-0" : ""}`}
          >
            <Image
              src="/hero/rohit-cutout.webp"
              alt={`${NAME}, smiling, arms folded, in a navy suit`}
              width={720}
              height={1062}
              preload
              sizes="(min-width: 1024px) 420px, 84vw"
              className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
            />
          </div>

          <svg viewBox="0 0 100 125" className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
            {open && (
              <path
                d={OUTLINE}
                fill="none"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress}
                strokeLinecap="round"
                strokeWidth={docked ? 4 : 1.6}
                className="stroke-sun transition-[stroke-dashoffset] duration-300 ease-linear"
              />
            )}
          </svg>

          {open && caption && !docked && (
            <p className="pointer-events-none absolute inset-x-[10%] bottom-[9%] text-balance text-center text-[15px] font-medium leading-7 text-white">
              <span className="rounded-lg bg-night/80 box-decoration-clone px-2 py-0.5">{caption}</span>
            </p>
          )}

          <button
            type="button"
            onClick={toggle}
            aria-label={state === "playing" ? "Pause intro" : "Play intro"}
            className="absolute inset-0 cursor-pointer rounded-[36%]"
          >
            {state !== "playing" && (
              <span className="hero-only absolute inset-x-0 bottom-[7%] flex justify-center">
                <span className="glass press inline-flex h-[50px] items-center gap-2 whitespace-nowrap rounded-full bg-white/85! pl-5 pr-6 text-[17px] font-semibold text-ink">
                  <Play size={18} strokeWidth={1.5} className="fill-current" aria-hidden />
                  {open ? "Resume" : "Play intro"}
                </span>
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="pip-ui" data-open={open || undefined} inert={!docked || hidden}>
        <div className={`grow-box ${hidden ? "opacity-0" : ""}`}>
          {state !== "playing" && (
            <span className="glass absolute bottom-1.5 left-1/2 grid size-9 bg-white/85! -translate-x-1/2 place-items-center rounded-full text-ink">
              <Play size={16} strokeWidth={1.5} className="translate-x-px fill-current" aria-hidden />
            </span>
          )}
          {docked && !hidden && (
            <button
              type="button"
              onClick={() => {
                reset();
                setDismissed(true);
              }}
              aria-label="Close intro video"
              className="press pointer-events-auto absolute -left-4 -top-4 grid size-11 cursor-pointer place-items-center text-ink"
            >
              <span className="glass grid size-7 place-items-center rounded-full">
                <X size={14} strokeWidth={2} aria-hidden />
              </span>
            </button>
          )}
        </div>
      </div>

      <LinkBar />
    </div>
  );
}
