import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { how } from "@/lib/content";

/** A working month: updates on Mondays, billing on the first working day. */
function MonthCalendar() {
  const { days, startsOn, length, status, billing } = how.calendar;
  // Monday-to-Friday cells, with the weekends left out.
  const cells: (number | null)[] = Array.from({ length: startsOn }, () => null);
  for (let d = 1; d <= length; d++) if ((startsOn + d - 1) % 7 < 5) cells.push(d);

  return (
    <div aria-hidden className="mt-7 grid max-w-md grid-cols-5 gap-1.5">
      {days.map((d) => (
        <span key={d} className="pb-1 text-[14px] text-fg/65">
          {d}
        </span>
      ))}
      {cells.map((d, i) => {
        const label = d === 1 ? billing : d && i % 5 === 0 ? status : null;
        return (
          <span
            key={i}
            className={`flex h-11 flex-col sm:h-14 justify-between rounded-md px-2 py-1 sm:py-1.5 text-[14px] leading-none ${
              label ? "bg-lime font-semibold text-ink" : d ? "bg-fg/[0.05] text-fg/65" : ""
            }`}
          >
            {d}
            {label && <span className="text-[13px]">{label}</span>}
          </span>
        );
      })}
    </div>
  );
}

/** What a client hears and when. Lime marks what an agent does first. */
export default function HowIRun() {
  return (
    <section id="how" aria-labelledby="how-title" className="bg-surface-alt py-12 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <SectionTitle id="how-title" title={how.title} />
          <Reveal>
            <MonthCalendar />
            <p className="mt-4 flex items-center gap-2.5 text-[15px] text-fg/75">
              <span aria-hidden className="h-4 w-4 shrink-0 rounded-[4px] bg-lime ring-1 ring-ink/20" />
              {how.legend}
            </p>
          </Reveal>
        </div>

        <Reveal as="ul" className="border-t-2 border-fg">
          {how.rhythm.map((r) => (
            <li key={r.key} className="border-b border-fg/20 py-5 last:border-b-0">
              <h3 className="font-sans text-[18px] font-bold leading-snug tracking-[-0.015em] text-fg">
                <span className={r.agent ? "rounded-[4px] bg-lime px-1.5 py-0.5 text-ink" : ""}>{r.when}</span>
              </h3>
              <p className="mt-1.5 max-w-[62ch] text-[16px] leading-relaxed text-fg/75">{r.what}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
