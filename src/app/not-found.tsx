import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-center text-white">
      <h1 className="text-[34px] font-semibold leading-tight tracking-[-0.02em]">This page isn&apos;t here</h1>
      <p className="mt-2 text-base text-white/85">The link may be old, or the page has moved.</p>
      <Link
        href="/"
        className="mt-6 inline-flex press h-[46px] items-center rounded-full bg-white px-6 text-[17px] font-semibold text-ink"
      >
        Go to the home page
      </Link>
    </div>
  );
}
