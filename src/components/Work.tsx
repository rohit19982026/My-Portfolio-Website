import Reveal from "./ui/Reveal";
import SectionTitle from "./ui/SectionTitle";
import { work } from "@/lib/content";

/*
 * Laid out like the risk log a project manager keeps: what went wrong, what he
 * did, how it ended. On a laptop the column names sit once at the top; on a
 * phone each entry stacks and carries its own.
 */
export default function Work() {
  const { columns } = work;
  const label = "font-heading text-[14px] font-semibold text-accent md:sr-only";

  return (
    <section id="work" aria-labelledby="work-title" className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionTitle id="work-title" title={work.title} />

        <Reveal className="mt-8 sm:mt-10">
          <div aria-hidden className="hidden grid-cols-[1.05fr_1.1fr_1fr] gap-10 pb-3 font-heading text-[15px] font-semibold text-accent md:grid">
            <span>{columns.problem}</span>
            <span>{columns.action}</span>
            <span>{columns.ending}</span>
          </div>
          <ul className="border-t-2 border-fg">
            {work.rows.map((r) => (
              <li
                key={r.key}
                className="grid gap-x-10 gap-y-3 border-b border-fg/20 py-6 last:border-b-0 md:grid-cols-[1.05fr_1.1fr_1fr] md:py-8"
              >
                <div>
                  <p className="sr-only">{columns.problem}</p>
                  <h3 className="font-sans text-[20px] font-bold leading-snug tracking-[-0.02em] text-fg sm:text-[22px]">
                    {r.problem}
                  </h3>
                </div>
                <div>
                  <p className={label}>{columns.action}</p>
                  <p className="text-[16px] leading-relaxed text-fg/75 max-md:mt-1">{r.action}</p>
                </div>
                <div>
                  <p className={label}>{columns.ending}</p>
                  <p className="text-[16px] font-semibold leading-relaxed text-fg max-md:mt-1">{r.ending}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
