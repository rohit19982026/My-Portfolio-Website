"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/*
 * The 29-second video under the hero photo. Made in video/hook (see the README
 * there to change its words or timing).
 *
 * It costs the page one small poster image until it scrolls into view, then
 * plays muted and loops. It stops when it leaves the screen, when the visitor
 * pauses it, and it never starts by itself for reduced motion or data saver.
 * Phones get their own 4:5 cut with bigger type.
 */
const WIDE = "(min-width: 640px)";

export default function HookVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const stoppedByVisitor = useRef(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (!stoppedByVisitor.current && !reduced.matches && !saveData) video.play().catch(() => {});
      },
      { threshold: 0.35 },
    );
    io.observe(video);

    // the browser picks a <source> once, so ask again if a tablet is turned
    const wide = window.matchMedia(WIDE);
    const onTurn = () => {
      const wasPlaying = !video.paused;
      video.load();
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

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <figure className="mt-8 sm:mt-10">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-[#efeee8] ring-1 ring-fg/10 sm:aspect-video sm:rounded-[1.75rem]">
        <picture>
          <source media={WIDE} srcSet="/video/hook-wide.webp" />
          <img src="/video/hook-tall.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload="none"
          aria-label="Short video: what Rohit does when a project runs late"
          aria-describedby="hook-video-text"
          onPlaying={() => {
            setStarted(true);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: started ? 1 : 0 }}
        >
          <source media={WIDE} src="/video/hook-wide.mp4" type="video/mp4" />
          <source src="/video/hook-tall.mp4" type="video/mp4" />
        </video>
      </div>

      <figcaption className="mt-3 flex items-center justify-between gap-3 text-[13.5px] text-fg/65">
        <span>29 seconds. No sound needed.</span>
        <span className="flex shrink-0 gap-2">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Pause the video" : "Play the video"} className={control}>
            {playing ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
          </button>
          <button type="button" onClick={toggleSound} aria-label={muted ? "Turn the sound on" : "Turn the sound off"} className={control}>
            {muted ? <VolumeX size={17} aria-hidden /> : <Volume2 size={17} aria-hidden />}
          </button>
        </span>
      </figcaption>

      <p id="hook-video-text" className="sr-only">
        Your project is late. You found out on Friday. The engineer knew on Monday and the team lead knew on Wednesday. I&apos;d
        have told you on Monday, with three ways to fix it. 95% of milestones delivered on schedule, on my Snowflake and AWS
        programs. $750K+ in new work from 3 clients, after their data migration. The month-end billing check took 10 hours. My AI
        agent does it in under 30 minutes. See the whole program on one page: a working demo with sample data is further down.
        Hiring? Freelance project? Founder without a PM? Tell me what&apos;s running late. Program, project or product work,
        remote from India.
      </p>
    </figure>
  );
}

const control =
  "flex h-11 w-11 items-center justify-center rounded-full border border-fg/20 text-fg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
