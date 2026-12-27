import AppIcon, { type AppName } from "./AppIcon";

/** The top of a job tile: company logo, job title, then the lines under it. */
export default function JobHeader({ id, icon, title, lines }: { id: string; icon: AppName; title: string; lines: string[] }) {
  return (
    <div className="flex items-center gap-3">
      <AppIcon name={icon} size={46} decorative />
      <div className="min-w-0">
        <h2 id={id} className="text-[20px] font-bold leading-6 tracking-[-0.02em]">
          {title}
        </h2>
        <p className="text-[15px] leading-5 opacity-80">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
