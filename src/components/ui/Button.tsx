import type { ReactNode } from "react";

type ButtonProps = {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  className?: string;
  target?: string;
  rel?: string;
  download?: boolean | string;
};

/** The site's one button. Styling and motion live in `.btn` (globals.css):
 *  it presses at once, releases on a short ease, and the primary one catches
 *  a single light sweep when a pointer arrives. */
export default function Button({
  href,
  onClick,
  children,
  variant = "primary",
  size = "md",
  className = "",
  target,
  rel,
  download,
}: ButtonProps) {
  const classes = `btn btn-${variant} ${size === "sm" ? "!min-h-10 !px-4 !text-[13px]" : ""} ${className}`;

  if (href) {
    return (
      <a href={href} target={target} rel={rel} download={download} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
