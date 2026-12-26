import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.02em]">This page isn&apos;t here</h1>
      <p className="mt-2 text-base text-ink-2">The link may be old, or the page has moved.</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-12 items-center rounded-xl bg-navy px-6 text-base font-medium text-on-navy transition-colors duration-200 hover:bg-navy-2"
      >
        Go to the home page
      </Link>
    </div>
  );
}
