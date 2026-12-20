import ValueSnapshot from "./ValueSnapshot";
import ToolsPanel from "./ToolsPanel";

/** The operating rhythm, the program lifecycle diagram and the daily tools,
 *  as they were on the page before, minus the numbers the hero now shows. */
export default function HowIRun() {
  return (
    <section id="how" aria-label="How I run programs" className="bg-surface-alt py-20 sm:py-24">
      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:space-y-16 sm:px-6">
        <ValueSnapshot showStats={false} />
        <div data-flow="dev">
          <ToolsPanel />
        </div>
      </div>
    </section>
  );
}
