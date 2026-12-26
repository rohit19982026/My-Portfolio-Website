import { FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "@/lib/content";

const links = [
  { label: "LinkedIn", href: LINKEDIN_URL, Icon: FaLinkedinIn, external: true },
  { label: "Email", href: `mailto:${EMAIL}`, Icon: Mail, external: false },
  { label: "GitHub", href: GITHUB_URL, Icon: FaGithub, external: true },
  { label: "Resume", href: RESUME_PATH, Icon: FileText, external: true },
];

/** The four links, always in one row. */
export default function IconLinks() {
  return (
    <ul className="grid grid-cols-4 gap-2 sm:flex sm:gap-6">
      {links.map(({ label, href, Icon, external }) => (
        <li key={label}>
          <a
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg text-[13px] text-on-navy-2 transition-colors duration-200 hover:text-on-navy sm:min-h-11 sm:flex-row sm:gap-2 sm:text-sm"
          >
            <Icon size={18} strokeWidth={1.5} aria-hidden />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
