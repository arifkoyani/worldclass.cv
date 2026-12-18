import type { ReactNode } from "react";
import Link from "next/link";

interface FeatureItem {
  badge: string;
  title: string;
  description: string;
  icon: ReactNode;
}

const CORE_FEATURES: readonly FeatureItem[] = [
  {
    badge: "Free Forever",
    title: "Zero Watermarks or Paywalls",
    description:
      "Build, edit, and download crisp PDF resumes as many times as you need. No subscriptions, no credit card, and no surprise checkout fees.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    badge: "Shareable Link",
    title: "Live Web Resume & 1-Click PDF",
    description:
      "Get a clean personal link like worldclass.cv/yourname that looks sharp on any phone or laptop, complete with an instant ATS-friendly PDF download.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 13C10.4295 13.5741 10.9774 14.0491 11.6066 14.3929C12.2357 14.7367 12.9315 14.9411 13.6467 14.9923C14.3618 15.0435 15.0796 14.9403 15.7513 14.6897C16.4231 14.4392 17.0331 14.047 17.54 13.54L20.54 10.54C21.4508 9.59695 21.9548 8.33394 21.9434 7.02296C21.932 5.71198 21.4061 4.45791 20.4791 3.53087C19.5521 2.60383 18.298 2.07799 16.987 2.0666C15.676 2.0552 14.413 2.55918 13.47 3.46997L11.75 5.17997M14 11C13.5705 10.4258 13.0226 9.9508 12.3934 9.60703C11.7642 9.26327 11.0684 9.05886 10.3533 9.00765C9.63816 8.95643 8.92037 9.05966 8.24861 9.3102C7.57685 9.56074 6.96684 9.95296 6.45996 10.46L3.45996 13.46C2.54917 14.403 2.04519 15.666 2.05659 16.977C2.06798 18.288 2.59382 19.542 3.52086 20.4691C4.4479 21.3961 5.70197 21.922 7.01295 21.9334C8.32393 21.9447 9.58694 21.4408 10.53 20.53L12.24 18.82"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    badge: "Stand Out",
    title: "Proof-of-Work Embeds",
    description:
      "Go beyond static bullet points. Attach live project demos, GitHub repos, Figma prototypes, short video intros, and client testimonials directly inside your CV.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M14.752 11.168L11.555 9.036C10.89 8.593 10 9.07 10 9.869V14.132C10 14.931 10.89 15.408 11.555 14.965L14.752 12.833C15.345 12.438 15.345 11.563 14.752 11.168Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="3"
          y="4"
          width="18"
          height="16"
          rx="3"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
    ),
  },
  {
    badge: "Smart Insights",
    title: "ATS Score & Eye-Track Heatmap",
    description:
      "Preview how hiring software parses your resume alongside a visual readability heatmap showing where a recruiter's eyes land first.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 3V21H21M7 14L11 10L15 13L20 7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    badge: "Real-Time Signal",
    title: "Recruiter View Notifications",
    description:
      "Know when a hiring manager opens your link, see how long they spent on each section, and get notified the moment your PDF is downloaded.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 12C4.5 7 8 5 12 5C16 5 19.5 7 22 12C19.5 17 16 19 12 19C8 19 4.5 17 2 12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
      </svg>
    ),
  },
  {
    badge: "True Ownership",
    title: "No Account Needed. Own Your File.",
    description:
      "Start building right away with automatic saves on your device. Download portable backups anytime or keep your resume synced in your own Google Drive.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 2L4 5V11.09C4 16.14 7.41 20.85 12 22C16.59 20.85 20 16.14 20 11.09V5L12 2Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-20 border-y border-[#E5E7E9] bg-[#F4FFF7] py-16 font-sans text-[#1E293B] lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#34C79A] bg-[#E5F4EB] px-4 py-1.5 text-[13px] leading-[18px] font-semibold tracking-[0.1px] text-[#0A2239]">
            Built for Modern Job Seekers
          </span>
          <h2 className="mt-4 text-balance text-[28px] leading-[34px] font-bold tracking-[-0.5px] text-[#0A2239] md:text-[36px] md:leading-[44px] md:tracking-[-0.7px]">
            Everything you need to land interviews—without paying a cent
          </h2>
          <p className="mt-3 text-pretty text-[16px] leading-[26px] text-[#545F73] md:text-[18px] md:leading-[28px]">
            Turn a static document into a clear, recruiter-ready profile you
            control from start to finish.
          </p>
        </div>

        {/* 6 Core Feature Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CORE_FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="group flex flex-col justify-between rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#34C79A] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E5F4EB] text-[#006C50] transition-colors group-hover:bg-[#34C79A] group-hover:text-[#0A2239]">
                    {feature.icon}
                  </span>
                  <span className="rounded-full bg-[#F4FFF7] px-3 py-1 text-[12px] font-semibold text-[#006C50] ring-1 ring-[#34C79A]/40">
                    {feature.badge}
                  </span>
                </div>

                <h3 className="mt-5 text-[18px] leading-[26px] font-bold tracking-[-0.2px] text-[#0A2239]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[24px] text-[#545F73]">
                  {feature.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* AI Job Tailoring Spotlight Banner */}
        <div className="mt-8 overflow-hidden rounded-[20px] border border-[#334861] bg-[#0A2239] p-6 text-white md:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#34C79A]/40 bg-[#34C79A]/15 px-3.5 py-1 text-[12px] font-semibold text-[#34C79A]">
                1-Click AI Job Tailoring
              </span>
              <h3 className="text-balance text-[24px] leading-[32px] font-bold tracking-[-0.4px] text-white md:text-[28px] md:leading-[36px]">
                Match any job description in seconds—your way
              </h3>
              <p className="text-[15px] leading-[24px] text-[#B2C8E6]">
                Paste a job link and instantly reorder your highlights, surface
                missing keywords, and sharpen impact bullets—with zero AI
                subscription markups.
              </p>
              <div className="pt-1">
                <Link
                  href="/create"
                  className="inline-flex items-center gap-2 rounded-[12px] bg-[#34C79A] px-5 py-2.5 text-[14px] font-bold text-[#0A2239] transition-colors hover:bg-[#4CC9A4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                >
                  <span>Try Job Tailoring Free</span>
                  <svg
                    width="16"
                    height="16"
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
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              <div className="rounded-[16px] border border-[#334861] bg-[#1C3249] p-5">
                <span className="inline-block rounded-md bg-[#34C79A]/20 px-2.5 py-1 text-[11px] font-semibold text-[#34C79A]">
                  Power Users
                </span>
                <h4 className="mt-3 text-[16px] font-bold text-white">
                  Bring Your Own AI Key
                </h4>
                <p className="mt-1.5 text-[14px] leading-[22px] text-[#B2C8E6]">
                  Connect your own OpenAI, Gemini, or Claude key privately on
                  your device for unlimited, instant 1-click resume tailoring.
                </p>
              </div>

              <div className="rounded-[16px] border border-[#334861] bg-[#1C3249] p-5">
                <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
                  No API Key Needed
                </span>
                <h4 className="mt-3 text-[16px] font-bold text-white">
                  1-Click &ldquo;Copy AI Prompt&rdquo;
                </h4>
                <p className="mt-1.5 text-[14px] leading-[22px] text-[#B2C8E6]">
                  No key? Click once to bundle your CV and target role, paste it
                  into your free ChatGPT or Gemini chat, and paste the update
                  right back in.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;
