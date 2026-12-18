import Link from "next/link";

export default function UsernameNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center">
      <span className="rounded-full border border-[#34C79A] bg-[#E5F4EB] px-3.5 py-1 text-xs font-bold text-[#006C50]">
        404 · CV Not Found
      </span>
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0A2239] sm:text-3xl">
        This CV link isn&apos;t claimed yet
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#545F73]">
        No public resume exists at this URL. You can create your own free CV and
        claim this link in minutes.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/templates/minimal-ats"
          className="rounded-[10px] bg-[#34C79A] px-5 py-2.5 text-sm font-bold text-[#0A2239] transition-colors hover:bg-[#2ab388]"
        >
          Create &amp; Claim Link
        </Link>
        <Link
          href="/"
          className="rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9]"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
