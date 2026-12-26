"use client";

import { Download, Pause, Play, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { INTRO_CAPTIONS, INTRO_VIDEO, NAME, RESUME_FILENAME, RESUME_PATH } from "@/lib/content";
import IconLinks from "./IconLinks";

// A soft squircle: rounder than a rounded rectangle, with no straight edges.
const SHAPE = "M.5 0C.9545 0 1 .0455 1 .5C1 .9545 .9545 1 .5 1C.0455 1 0 .9545 0 .5C0 .0455 .0455 0 .5 0Z";
// The same bottom half with an open top, in a box 18% taller than the shape.
// It lets the photo rise out of the top while the sides and bottom stay cut.
const POP_OUT = "M0 0H1V.5763C1 .9614 .9545 1 .5 1C.0455 1 0 .9614 0 .5763Z";
// The outline as a 100 x 125 drawing, starting at the top centre.
const OUTLINE =
  "M50 0C95.45 0 100 5.69 100 62.5C100 119.31 95.45 125 50 125C4.55 125 0 119.31 0 62.5C0 5.69 4.55 0 50 0Z";

type State = "idle" | "playing" | "paused";

/** Cross-fades a layout change where the browser can, and just makes it otherwise. */
function withFade(change: () => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !document.startViewTransition) return change();
  document.startViewTransition(() => flushSync(change));
}

export default function IntroCard() {
  const video = useRef<HTMLVideoElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [progress, setProgress] = useState(0);
  const [caption, setCaption] = useState("");
  const [slotInView, setSlotInView] = useState(true);

  const open = state !== "idle";
  const docked = open && !slotInView;

  const play = useCallback(() => {
    const el = video.current;
    if (!el) return;
    // Hidden, not disabled: the captions load and are drawn inside the shape below.
    if (el.textTracks[0]) el.textTracks[0].mode = "hidden";
    el.play().catch(() => setState("idle"));
  }, []);

  const toggle = useCallback(() => {
    const el = video.current;
    if (!el) return;
    if (el.paused) play();
    else el.pause();
  }, [play]);

  const close = useCallback(() => {
    const el = video.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    withFade(() => {
      setState("idle");
      setProgress(0);
      setCaption("");
    });
  }, []);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setSlotInView(entry.intersectionRatio > 0.25), {
      threshold: [0, 0.25, 0.5],
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const track = video.current?.textTracks[0];
    if (!track) return;
    const show = () => setCaption((track.activeCues?.[0] as VTTCue | undefined)?.text ?? "");
    track.addEventListener("cuechange", show);
    return () => track.removeEventListener("cuechange", show);
  }, []);

  return (
    <header
      data-open={open || undefined}
      className="group/card intro-grid relative rounded-t-3xl bg-navy px-5 pb-4 pt-6 text-on-navy sm:px-8 lg:px-12 lg:pb-8 lg:pt-14"
    >
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="intro-shape" clipPathUnits="objectBoundingBox">
          <path d={SHAPE} />
        </clipPath>
        <clipPath id="intro-pop" clipPathUnits="objectBoundingBox">
          <path d={POP_OUT} />
        </clipPath>
      </svg>

      <div className="[grid-area:name]">
        <h1 className="text-[34px] font-semibold leading-[1.02] tracking-[-0.02em] [font-stretch:88%] sm:text-5xl lg:text-[68px] lg:tracking-[-0.03em]">
          {NAME}
        </h1>
        <p className="mt-3 text-[17px] leading-6 text-on-navy-2 lg:mt-5 lg:text-xl">
          Project Manager at <span className="font-medium text-on-navy">phData</span>
        </p>
      </div>

      <div ref={slot} className="intro-slot [grid-area:video]">
        <div className={docked ? "intro-dock" : "relative h-full w-full"}>
          <svg
            viewBox="0 0 100 125"
            preserveAspectRatio="none"
            className="absolute -inset-[6px] h-[calc(100%+12px)] w-[calc(100%+12px)] overflow-visible"
            aria-hidden
          >
            <path
              d={OUTLINE}
              className={docked ? "fill-navy" : "fill-none stroke-on-navy/25"}
              strokeWidth={0.5}
            />
            {open && (
              <path
                d={OUTLINE}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress}
                className="fill-none stroke-lime transition-[stroke-dashoffset] duration-300 ease-linear"
                strokeWidth={docked ? 2.4 : 1}
              />
            )}
          </svg>

          <div className="absolute inset-0 bg-backdrop [clip-path:url(#intro-shape)]">
            <video
              ref={video}
              src={INTRO_VIDEO}
              preload="none"
              playsInline
              aria-label={`${NAME} introduces himself`}
              className={`h-full w-full object-cover ${open ? "" : "invisible"}`}
              onPlay={() => (open ? setState("playing") : withFade(() => setState("playing")))}
              onPause={() => setState((s) => (s === "idle" ? s : "paused"))}
              onTimeUpdate={(e) => {
                const { currentTime, duration } = e.currentTarget;
                if (duration) setProgress(currentTime / duration);
              }}
              onEnded={close}
            >
              <track kind="captions" src={INTRO_CAPTIONS} srcLang="en" label="English" />
            </video>
            {open && caption && !docked && (
              <p className="absolute inset-x-[12%] bottom-[9%] text-balance text-center text-[15px] font-medium leading-7 text-on-navy">
                <span className="box-decoration-clone rounded bg-navy/85 px-2 py-0.5">{caption}</span>
              </p>
            )}
          </div>

          {!open && (
            <Image
              src="/hero/rohit-cutout.webp"
              alt={`${NAME}, smiling, arms folded, in a navy suit`}
              width={720}
              height={1062}
              preload
              sizes="(min-width: 1024px) 360px, 45vw"
              className="intro-rise pointer-events-none absolute inset-x-0 bottom-0 h-[118%] w-full [clip-path:url(#intro-pop)]"
            />
          )}

          <button
            type="button"
            onClick={toggle}
            aria-label={state === "playing" ? "Pause intro" : "Play intro"}
            className="absolute inset-0 grid cursor-pointer place-items-center rounded-[36%]"
          >
            {!open && (
              <span className="absolute bottom-[2%] right-[2%] grid size-11 place-items-center rounded-full bg-lime text-navy ring-4 ring-navy lg:size-14">
                <Play size={18} strokeWidth={1.5} className="translate-x-px fill-current" aria-hidden />
              </span>
            )}
            {state === "paused" && (
              <span className="grid size-12 place-items-center rounded-full bg-lime text-navy">
                <Play size={18} strokeWidth={1.5} className="translate-x-px fill-current" aria-hidden />
              </span>
            )}
          </button>
          {docked && (
            <button
              type="button"
              onClick={close}
              aria-label="Close intro"
              className="absolute -right-4 -top-4 grid size-11 cursor-pointer place-items-center"
            >
              <span className="grid size-7 place-items-center rounded-full border border-on-navy/20 bg-navy text-on-navy">
                <X size={16} strokeWidth={1.5} aria-hidden />
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="[grid-area:rest]">
        <p className="max-w-[34rem] text-base leading-6 text-on-navy-2 lg:text-lg lg:leading-7">
          I run data and AI projects for US Fortune 500 clients, and build the AI agents that handle the reporting.
        </p>
        <div className="mt-5 flex gap-2 sm:gap-3 lg:mt-8">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-lime px-3 text-[15px] font-semibold text-navy transition-colors duration-200 hover:bg-lime-2 sm:flex-none sm:px-6 sm:text-base"
          >
            {state === "playing" ? (
              <Pause size={18} strokeWidth={1.5} className="fill-current" aria-hidden />
            ) : (
              <Play size={18} strokeWidth={1.5} className="fill-current" aria-hidden />
            )}
            {state === "playing" ? "Pause intro" : "Play intro"}
          </button>
          <a
            href={RESUME_PATH}
            download={RESUME_FILENAME}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-on-navy/20 px-3 text-[15px] font-medium transition-colors duration-200 hover:border-on-navy/50 sm:flex-none sm:px-6 sm:text-base"
          >
            <Download size={18} strokeWidth={1.5} aria-hidden />
            <span>
              <span className="max-[379px]:hidden">Download </span>
              <span className="max-[379px]:capitalize">resume</span>
            </span>
          </a>
        </div>
        <div className="mt-4 border-t border-on-navy/10 pt-3 lg:mt-8 lg:pt-4">
          <IconLinks />
        </div>
      </div>
    </header>
  );
}
