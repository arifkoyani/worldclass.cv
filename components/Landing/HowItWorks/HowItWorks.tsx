import Link from "next/link";

interface StepItem {
  step: string;
  title: string;
  description: string;
  highlight: string;
}

const STEPS: readonly StepItem[] = [
  {
    step: "01",
    title: "Start Instantly — No Sign-Up",
    description:
      "Pick a clean template or bring your existing resume. Your progress auto-saves privately on your device so you can start writing in seconds.",
    highlight: "Zero account walls",
  },
  {
    step: "02",
    title: "Tailor & Add Proof of Work",
    description:
      "Paste any job link to align your highlights, check your live ATS score and readability heatmap, and embed real demos, repos, or short video intros.",
    highlight: "Built-in ATS & AI tailoring",
  },
  {
    step: "03",
    title: "Download PDF or Go Live",
    description:
      "Export an unlimited, watermark-free PDF anytime, or publish worldclass.cv/yourname and get notified the moment a recruiter views your profile.",
    highlight: "PDF + live profile + alerts",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-[#0A2239] py-16 font-sans text-white lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#34C79A]/40 bg-[#34C79A]/15 px-4 py-1.5 text-[13px] leading-[18px] font-semibold text-[#34C79A]">
            How It Works
          </span>
          <h2 className="mt-4 text-balance text-[28px] leading-[34px] font-bold tracking-[-0.5px] text-white md:text-[36px] md:leading-[44px] md:tracking-[-0.7px]">
            From blank page to interview-ready in three simple steps
          </h2>
          <p className="mt-3 text-pretty text-[16px] leading-[26px] text-[#B2C8E6]">
            No complicated setup, no trial countdowns—just a fast path to a
            standout application.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <article
              key={item.step}
              className="flex flex-col justify-between rounded-[16px] border border-[#334861] bg-[#1C3249] p-6 transition-colors duration-200 hover:border-[#34C79A]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#34C79A] font-mono text-[14px] font-bold text-[#0A2239]">
                    {item.step}
                  </span>
                  <span className="rounded-full border border-[#334861] bg-[#0A2239] px-3 py-1 text-[11px] font-semibold text-[#B2C8E6]">
                    {item.highlight}
                  </span>
                </div>

                <h3 className="mt-5 text-[19px] leading-[26px] font-bold tracking-[-0.2px] text-white">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[24px] text-[#B2C8E6]">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA Strip */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 text-center">
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#34C79A] px-7 py-3.5 text-[15px] font-bold text-[#0A2239] transition-colors hover:bg-[#4CC9A4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
          >
            <span>Start Building Free Now</span>
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.167 10H15.833M15.833 10L10.833 5M15.833 10L10.833 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <p className="text-[13px] font-medium text-[#B2C8E6]">
            Back up anytime to your own device or Google Drive
          </p>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
