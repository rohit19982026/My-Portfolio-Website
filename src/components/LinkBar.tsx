import { FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "@/lib/content";

const links = [
  { label: "LinkedIn", href: LINKEDIN_URL, Icon: FaLinkedinIn, external: true },
  { label: "Email", href: `mailto:${EMAIL}`, Icon: Mail, external: false },
  { label: "GitHub", href: GITHUB_URL, Icon: FaGithub, external: true },
  { label: "Resume", href: RESUME_PATH, Icon: FileText, external: true },
];

/** The four links in one floating row, on every page. */
export default function LinkBar() {
  return (
    <nav aria-label="Contact links" className="link-bar">
      <ul className="glass flex h-[60px] items-center justify-between rounded-full px-1.5">
        {links.map(({ label, href, Icon, external }) => (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              title={label}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="press grid size-12 place-items-center rounded-full text-ink hover:bg-white/60"
            >
              <Icon size={21} strokeWidth={1.75} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
