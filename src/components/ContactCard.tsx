import { EMAIL, handover, PHONE, PHONE_URL } from "@/lib/content";

/** The last tile on each page: what to hand over, then how. Written out so it can be copied. */
export default function ContactCard() {
  return (
    <footer className="widget glass px-4 pb-1.5 pt-4 lg:px-5 lg:pt-5">
      <h2 className="text-[22px] font-bold leading-7 tracking-[-0.03em] lg:text-[24px]">{handover.title}</h2>
      <p className="mt-1 max-w-[36rem] text-[16px] leading-[22px]">{handover.text}</p>
      <div className="mt-1.5 flex flex-wrap gap-x-4 lg:gap-x-6 text-[15px] font-medium">
        <a className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <a className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href={PHONE_URL}>
          {PHONE}
        </a>
      </div>
    </footer>
  );
}
