/** Rows with a label on the left and its number on the right, as on an iPhone settings screen. */
export default function Figures({ rows, className = "" }: { rows: { label: string; value: string }[]; className?: string }) {
  return (
    <dl className={className}>
      {rows.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-3 border-t-[0.5px] border-current/30 py-2 text-[min(16px,4.1vw)] leading-[22px]"
        >
          <dt>{label}</dt>
          <dd className="whitespace-nowrap font-bold tracking-[-0.015em]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
