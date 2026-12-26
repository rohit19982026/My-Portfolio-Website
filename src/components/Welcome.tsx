"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { INTRO_POSTER, welcome } from "@/lib/content";

/** Stays true until the page is reloaded, so coming back from /ai-work doesn't show it again. */
let seen = false;

/** A notification that drops in like on an iPhone and leaves by itself. A tap or swipe sends it away sooner. */
export default function Welcome() {
  const [state, setState] = useState<"in" | "leaving" | "gone">(seen ? "gone" : "in");

  useEffect(() => {
    seen = true;
  }, []);

  if (state === "gone") return null;
  return (
    <div className="welcome">
      <div
        className="welcome-banner glass flex w-full max-w-[380px] cursor-pointer select-none items-center gap-3 rounded-[26px] p-3.5 text-ink"
        data-leaving={state === "leaving" || undefined}
        onPointerUp={() => setState("leaving")}
        onAnimationEnd={() => setState("gone")}
      >
        <Image
          src={INTRO_POSTER}
          alt=""
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-full bg-[#d9dade] object-cover object-top"
        />
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold leading-5">
            {welcome.title}
            <span className="text-[13px] font-normal text-ink-2">now</span>
          </p>
          <p className="text-[15px] leading-5">{welcome.text}</p>
        </div>
      </div>
    </div>
  );
}
