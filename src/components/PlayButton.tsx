"use client";

import { IoPause, IoPlay } from "react-icons/io5";
import { intro, useIntro } from "@/lib/intro";

export default function PlayButton({ className = "" }: { className?: string }) {
  const state = useIntro();
  const Icon = state === "playing" ? IoPause : IoPlay;
  return (
    <button
      type="button"
      onClick={intro.toggle}
      className={`press inline-flex h-[46px] px-5 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--btn)] text-[16px] font-semibold text-[var(--btn-ink)] ${className}`}
    >
      <Icon size={18} aria-hidden />
      {state === "playing" ? "Pause intro" : "Play intro"}
    </button>
  );
}
