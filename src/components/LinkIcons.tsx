import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "@/lib/content";
import AppIcon from "./AppIcon";

const links = [
  { label: "LinkedIn", href: LINKEDIN_URL, icon: "linkedin", external: true },
  { label: "Email", href: `mailto:${EMAIL}`, icon: "mail", external: false },
  { label: "GitHub", href: GITHUB_URL, icon: "github", external: true },
  { label: "Resume", href: RESUME_PATH, icon: "resume", external: true },
] as const;

/** The four links as app icons in one row. Used in the dock, and in the desktop profile panel. */
export default function LinkIcons({ size }: { size: number }) {
  return (
    <ul className="flex justify-between">
      {links.map(({ label, href, icon, external }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="press block rounded-[28%]"
          >
            <AppIcon name={icon} size={size} decorative />
          </a>
        </li>
      ))}
    </ul>
  );
}
