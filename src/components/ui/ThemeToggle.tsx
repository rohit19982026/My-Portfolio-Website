"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme, setTheme } from "@/lib/useTheme";

/** Sun/moon swap: the two icons cross with opacity, scale and a little blur,
 *  so the change reads as one state turning into the other. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const isLight = theme === "light";
  const reduce = useReducedMotion();
  const swap = reduce
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.6, rotate: -45, filter: "blur(4px)" },
        animate: { opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" },
        exit: { opacity: 0, scale: 0.6, rotate: 45, filter: "blur(4px)" },
      };

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      aria-pressed={isLight}
      className={`inline-grid h-10 w-10 place-items-center rounded-full text-fg/70 transition-[color,background-color] duration-200 hover:bg-fg/[0.07] hover:text-fg active:scale-[0.94] ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isLight ? "moon" : "sun"}
          {...swap}
          transition={{ type: "spring", duration: 0.3, bounce: 0 }}
          className="col-start-1 row-start-1 inline-flex"
        >
          {isLight ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
