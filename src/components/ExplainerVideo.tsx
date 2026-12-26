"use client";

import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from "react";

/*
 * The 92-second explainer under the hero photo. Made in video/explainer (see
 * the README there to change its words, pictures or sound).
 *
 * It loads nothing but a poster until it scrolls into view, then plays muted
 * with captions. "Play with sound" starts it again from the top. It stops when
 * it leaves the screen or when the visitor pauses it, and it never starts by
 * itself for reduced motion or data saver. Phones get their own 4:5 cut with
 * bigger type.
 *
 * Once it plays with sound, scrolling on doesn't stop it: it docks in the
 * bottom left corner, so people can watch while they look at the resume.
 */
const WIDE = "(min-width: 640px)";

export type ExplainerHandle = { playWithSound: () => void };

export default function ExplainerVideo({ ref: handle }: { ref?: Ref<ExplainerHandle> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const textId = useId();
  const stoppedByVisitor = useRef(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || !frame.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    const io = new IntersectionObserver(
      ([entry]) => {
        const listening = !video.muted && !video.paused;
        setDocked(!entry.isIntersecting && listening);
        if (!entry.isIntersecting) {
          if (!listening) video.pause();
        } else if (!stoppedByVisitor.current && !reduced.matches && !saveData) video.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    // the frame keeps its place on the page while the video is docked
    io.observe(frame.current);

    // the browser picks a <source> once, so ask again if a tablet is turned
    const wide = window.matchMedia(WIDE);
    const onTurn = () => {
      const wasPlaying = !video.paused;
      const at = video.currentTime;
      video.load();
      video.currentTime = at;
      if (wasPlaying) video.play().catch(() => {});
    };
    wide.addEventListener("change", onTurn);
    return () => {
      io.disconnect();
      wide.removeEventListener("change", onTurn);
    };
  }, []);

  const togglePlay = () => {
    const video = ref.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const setSound = (on: boolean) => {
    const video = ref.current;
    if (!video) return;
    video.muted = !on;
    setMuted(!on);
  };

  const playWithSound = () => {
    const video = ref.current;
    if (!video) return;
    setSound(true);
    video.currentTime = 0;
    stoppedByVisitor.current = false;
    video.play().catch(() => {});
  };
  useImperativeHandle(handle, () => ({ playWithSound }));

  const closeDock = () => {
    stoppedByVisitor.current = true;
    ref.current?.pause();
    setDocked(false);
  };

  return (
    <figure id="intro">
      <div ref={frame} className="aspect-[4/5] rounded-[1.25rem] bg-[#0d0d0f] sm:aspect-video sm:rounded-[1.75rem]">
        <div
          className={`overflow-hidden bg-[#0d0d0f] ring-1 ring-fg/10 ${
            docked
              ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] aspect-[4/5] w-36 rounded-2xl shadow-[0_18px_40px_-12px_rgba(8,12,40,0.6)] sm:aspect-video sm:w-80"
              : "relative h-full w-full rounded-[inherit]"
          }`}
        >
          <picture>
            <source media={WIDE} srcSet="/video/explainer-wide.webp" />
            <img
              src="/video/explainer-tall.webp"
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <video
            ref={ref}
            muted
            loop={muted}
            playsInline
            preload="none"
            aria-label="Explainer video: what Rohit does when a project runs late, and where he has done it"
            aria-describedby={textId}
            onClick={togglePlay}
            onPlaying={() => {
              setStarted(true);
              setPlaying(true);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              stoppedByVisitor.current = true;
              setDocked(false);
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
            className="absolute inset-0 h-full w-full cursor-pointer object-cover"
            style={{ opacity: started ? 1 : 0 }}
          >
            <source media={WIDE} src="/video/explainer-wide.mp4" type="video/mp4" />
            <source src="/video/explainer-tall.mp4" type="video/mp4" />
          </video>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
            <div className="h-full origin-left bg-lime" style={{ transform: `scaleX(${time})` }} />
          </div>
          {docked && (
            <button
              type="button"
              onClick={closeDock}
              aria-label="Stop and close the video"
              className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white">
                <X size={16} aria-hidden />
              </span>
            </button>
          )}
        </div>
      </div>

      <figcaption className="mt-3 flex items-center justify-between gap-3 text-[13.5px] text-fg/65">
        <span>Who I am and what you get, in 92 seconds.</span>
        <span className="flex shrink-0 gap-2">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Pause the video" : "Play the video"} className={control}>
            {playing ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
          </button>
          {muted ? (
            <button
              type="button"
              onClick={playWithSound}
              className="inline-flex h-11 items-center gap-2 rounded-pill bg-lime px-4 font-heading text-[13px] font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Volume2 size={17} aria-hidden /> <span>Play<span className="max-sm:sr-only"> with</span> sound</span>
            </button>
          ) : (
            <button type="button" onClick={() => setSound(false)} aria-label="Turn the sound off" className={control}>
              <VolumeX size={17} aria-hidden />
            </button>
          )}
        </span>
      </figcaption>

      <p id={textId} className="sr-only">
        It&apos;s Friday, 6 p.m. Nina just found out her project is three weeks late. Her engineer knew on Monday. Nobody told
        her. So let&apos;s go back to Monday, and put Rohit on the project. The data still shows up late. But this time, Nina
        hears about it the same day, with three ways to fix it. This is Rohit Kumar Singh. He runs data and AI projects for
        Fortune 500 companies in the US. Four or five at a time, from Kolkata, India. So, what do you need from a project
        manager? Projects that stay on schedule? On his Snowflake and AWS programs, 95% of milestones were delivered on
        schedule. Clients who stay with you? Three of his stayed on after their data migration, and brought more than $750,000
        of new work. Less admin for your team? Rohit builds AI agents for that. Checking a month of billing took 10 hours. His
        agent does it in under 30 minutes. At British Telecom, he made over 50 changes a year to live networks. None of them
        disrupted service. At phData, he runs projects worth up to $2 million, with teams of up to 15 engineers. He&apos;s
        taught an 80-person project office to use AI. And he&apos;s a Claude Certified Architect. Now it&apos;s Friday again.
        Nina&apos;s project is on track, and she&apos;s going home on time. What&apos;s running late on your side? Tell Rohit.
      </p>
    </figure>
  );
}

const control =
  "flex h-11 w-11 items-center justify-center rounded-full border border-fg/20 text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
