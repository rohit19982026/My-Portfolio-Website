import ValueSnapshot from "./ValueSnapshot";

/** The operating rhythm and the program lifecycle diagram. The daily tools
 *  panel now sits with the rest of the tools, in the stack section. */
export default function HowIRun() {
  return (
    <section id="how" aria-label="How I run programs" className="scroll-mt-20 bg-surface-alt py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ValueSnapshot showStats={false} />
      </div>
    </section>
  );
}
