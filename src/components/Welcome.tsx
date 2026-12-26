"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type AnimationEvent } from "react";
import { INTRO_POSTER, welcome } from "@/lib/content";

/** Opening takes 2 seconds, counting the 1 second wait. The rest is time to read. */
const LEAVE_AFTER = 7500;

/** Stays true until the page is reloaded, so coming back from /ai-work doesn't show it again. */
let seen = false;

/** A message from Rohit that opens and closes like the Dynamic Island. The motion is in globals.css. */
export default function Welcome() {
  const [state, setState] = useState<"in" | "leaving" | "gone">(seen ? "gone" : "in");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const leave = useCallback(() => setState((now) => (now === "in" ? "leaving" : now)), []);
  const leaveIn = useCallback(
    (ms: number) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(leave, ms);
    },
    [leave],
  );

  useEffect(() => {
    seen = true;
    leaveIn(LEAVE_AFTER);
    return () => clearTimeout(timer.current);
  }, [leaveIn]);

  const onAnimationEnd = (e: AnimationEvent) => {
    if (state === "leaving" && e.target === e.currentTarget) setState("gone");
  };

  if (state === "gone") return null;
  return (
    <div className="welcome" data-leaving={state === "leaving" || undefined}>
      {/* A tap or swipe sends it away. A mouse resting on it keeps it open. */}
      <div
        className="welcome-note text-ink"
        onPointerUp={leave}
        onPointerEnter={(e) => e.pointerType === "mouse" && clearTimeout(timer.current)}
        onPointerLeave={(e) => e.pointerType === "mouse" && leaveIn(1500)}
        onAnimationEnd={onAnimationEnd}
      >
        <div className="welcome-glass glass" aria-hidden />
        <div className="welcome-photo">
          <Image
            src={INTRO_POSTER}
            alt=""
            width={96}
            height={96}
            className="size-full origin-[50%_30%] scale-[1.3] object-cover object-top"
          />
        </div>
        <div className="welcome-words">
          <p className="flex items-baseline justify-between text-[15px] font-semibold leading-5 tracking-[-0.01em]">
            {welcome.from}
            <span className="text-[13px] font-normal tracking-normal text-ink-2">now</span>
          </p>
          <p className="mt-0.5 text-[15px] leading-[21px]">{welcome.text}</p>
        </div>
      </div>
    </div>
  );
}
