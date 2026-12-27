"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { IoClose, IoPlay } from "react-icons/io5";
import { INTRO_CAPTIONS, INTRO_POSTER, INTRO_READY, INTRO_VIDEO, NAME } from "@/lib/content";
import { intro, useIntro } from "@/lib/intro";
import GlassLens from "./GlassLens";
import LinkIcons from "./LinkIcons";

/**
 * The intro video. It lives in the root layout, outside the pages, so it keeps
 * playing when the visitor opens another page. How it moves is in globals.css.
 */
export default function IntroPlayer() {
  const home = usePathname() === "/";
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const state = useIntro();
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
    // Hidden, not disabled: the captions load and are drawn in the bubble below.
    if (el.textTracks[0]) el.textTracks[0].mode = "hidden";
    setDismissed(false);
    el.play().catch(() => intro.set("idle"));
  }, []);

  useEffect(() => intro.onToggle(toggle), [toggle]);

  const reset = useCallback(() => {
    const el = video.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    intro.set("idle");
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
      setSettled(!wide.matches && done > 0.85);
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
    <div ref={root} data-home={home || undefined} data-still={!INTRO_READY || undefined}>
      <GlassLens />
      <div className="scroll-edge" aria-hidden />

      <div className="traveller" data-docked={docked || undefined} data-open={open || undefined} inert={hidden}>
        <div className={`grow relative size-full ${hidden ? "opacity-0" : ""}`}>
          {/* The rim is a band of glass around the picture, not a line on top of it. */}
          <div className="glass glass-clear absolute! inset-0 rounded-full" />
          <div className="absolute inset-[4.5%] overflow-hidden rounded-full bg-[#d9dade] shadow-[0_0_0_0.5px_rgb(var(--shade)/0.25)]">
            <Image
              src={INTRO_POSTER}
              alt={`${NAME}, smiling, in a navy suit`}
              width={640}
              height={640}
              preload
              sizes="(min-width: 1024px) 248px, 240px"
              className="absolute inset-0 size-full object-cover"
            />
            {INTRO_READY && (
              <video
                ref={video}
                src={INTRO_VIDEO}
                preload="none"
                playsInline
                aria-label={`${NAME}, intro video. Voice: elevenlabs.io`}
                className={`absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ${open ? "" : "opacity-0"}`}
                onPlay={() => intro.set("playing")}
                onPause={() => intro.get() === "playing" && intro.set("paused")}
                onTimeUpdate={(e) => {
                  const { currentTime, duration } = e.currentTarget;
                  if (duration) setProgress(currentTime / duration);
                }}
                onEnded={reset}
              >
                <track kind="captions" src={INTRO_CAPTIONS} srcLang="en" label="English" />
              </video>
            )}
          </div>

          {open && (
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 -rotate-90" aria-hidden>
              <circle
                cx="50"
                cy="50"
                r="47.75"
                fill="none"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress}
                strokeLinecap="round"
                strokeWidth={docked ? 4 : 2.6}
                className="stroke-on transition-[stroke-dashoffset] duration-300 ease-linear"
              />
            </svg>
          )}

          {INTRO_READY && (
            <button
              type="button"
              onClick={toggle}
              aria-label={state === "playing" ? "Pause intro" : "Play intro"}
              className="absolute inset-0 cursor-pointer rounded-full"
            >
              {!docked && state !== "playing" && (
                <span className="absolute bottom-[3%] right-[3%] grid size-12 place-items-center rounded-full bg-white text-ink shadow-[0_4px_14px_rgb(var(--shade)/0.35)]">
                  <IoPlay size={22} className="translate-x-[1.5px]" aria-hidden />
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="corner-ui" data-open={open || undefined} inert={!docked || hidden}>
        <div className={`grow-box ${hidden ? "opacity-0" : ""}`}>
          {INTRO_READY && state !== "playing" && (
            <span className="absolute -bottom-0.5 -right-0.5 grid size-8 place-items-center rounded-full bg-white text-ink shadow-[0_2px_8px_rgb(var(--shade)/0.35)]">
              <IoPlay size={15} className="translate-x-px" aria-hidden />
            </span>
          )}
          {docked && !hidden && (
            <button
              type="button"
              onClick={() => {
                reset();
                setDismissed(true);
              }}
              aria-label={INTRO_READY ? "Close intro video" : "Close photo"}
              className="press pointer-events-auto absolute -left-3 -top-3 grid size-11 cursor-pointer place-items-center text-white"
            >
              <span className="grid size-6 place-items-center rounded-full bg-[#1c1c1e]/90 shadow-[0_0_0_1px_rgb(255_255_255/0.35)]">
                <IoClose size={16} aria-hidden />
              </span>
            </button>
          )}
        </div>
      </div>

      {open && caption && (
        <p className="live-caption rounded-[20px] bg-[#1c1c1e]/95 px-4 py-2.5 text-[15px] font-medium leading-5 text-white">
          {caption}
        </p>
      )}

      <nav aria-label="Contact links" className="dock glass glass-clear dock-glass fixed! rounded-[26px] p-[9px]">
        <LinkIcons size={40} />
      </nav>
    </div>
  );
}
