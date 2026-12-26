import { EMAIL, PHONE } from "@/lib/content";

/** Written out so it can be copied, for visitors without a mail app set up. */
export default function ContactLine() {
  return (
    <footer className="flex flex-wrap justify-center gap-x-6 px-4 py-6 text-sm text-ink-2">
      <a className="inline-flex min-h-11 items-center hover:text-ink" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <a className="inline-flex min-h-11 items-center hover:text-ink" href={`tel:${PHONE.replaceAll(" ", "")}`}>
        {PHONE}
      </a>
      <span className="inline-flex min-h-11 items-center">Kolkata, India</span>
    </footer>
  );
}
