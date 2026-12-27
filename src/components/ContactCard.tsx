import { EMAIL, handover, PHONE, PHONE_URL } from "@/lib/content";
import AppIcon from "./AppIcon";

const rows = [
  { icon: "mail", label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { icon: "call", label: "Phone", value: PHONE, href: PHONE_URL },
] as const;

/** The last tile on each page: what working together looks like, then how to get in touch. Written out so it can be copied. */
export default function ContactCard() {
  return (
    <footer className="widget glass px-4 pb-1 pt-4 lg:px-5 lg:pt-5">
      <h2 className="text-balance text-[22px] font-bold leading-7 tracking-[-0.03em] lg:text-[24px]">{handover.title}</h2>
      <p className="mt-1 max-w-[36rem] text-[16px] leading-[22px]">{handover.text}</p>
      <ul className="mt-2">
        {rows.map(({ icon, label, value, href }, i) => (
          <li key={label}>
            <a href={href} className="press group flex items-center gap-3">
              <AppIcon name={icon} size={30} decorative />
              <span
                className={`flex min-h-12 flex-1 items-center justify-between gap-3 text-[min(16px,4.1vw)] ${i ? "border-t-[0.5px] border-current/20" : ""}`}
              >
                <span className="opacity-80">{label}</span>
                <span className="font-semibold underline-offset-4 group-hover:underline">{value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
