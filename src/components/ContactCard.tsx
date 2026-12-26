import { EMAIL, PHONE } from "@/lib/content";

/** Written out so it can be copied, for visitors without a mail app set up. */
export default function ContactCard() {
  return (
    <footer className="widget glass flex flex-wrap gap-x-6 px-4 py-1.5 text-[15px] text-white/90">
      <a className="inline-flex min-h-11 items-center hover:text-white" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <a className="inline-flex min-h-11 items-center hover:text-white" href={`tel:${PHONE.replaceAll(" ", "")}`}>
        {PHONE}
      </a>
      <span className="inline-flex min-h-11 items-center">Kolkata, India</span>
    </footer>
  );
}
