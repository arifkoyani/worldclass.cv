import Image from "next/image";
import Link from "next/link";

const HERO_IMAGE_URL = "/images/hero-cv.jpg";

export function Hero() {
    return (
        <section className="bg-[#FFFFFF] py-16 font-sans text-[#1E293B] lg:py-24">
            <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12">
                {/* Hero Left Copy */}
                <div className="flex flex-col items-start gap-6 lg:col-span-6">
                    <span
                        role="status"
                        className="inline-flex items-center gap-2 rounded-full border border-[#34C79A] bg-[#E5F4EB] px-4 py-1.5 text-[#0A2239]"
                    >
                        <span
                            className="inline-block h-2 w-2 rounded-full bg-[#006C50]"
                            aria-hidden="true"
                        />
                        <span className="text-[13px] leading-[18px] font-semibold tracking-[0.1px]">
                            100% Free • No Watermark • No Sign-Up Required
                        </span>
                    </span>

                    <h1 className="text-balance text-[32px] leading-[38px] font-extrabold tracking-[-0.8px] text-[#0A2239] md:text-[56px] md:leading-[62px] md:tracking-[-1.4px]">
                        Build a{" "}
                        <span className="inline-block rounded-[6px] bg-[#34C79A] px-2.5 py-0.5 text-[#0A2239]">
                            world-class CV
                        </span>{" "}
                        in minutes. Share it anywhere.
                    </h1>

                    <p className="max-w-prose text-pretty text-[18px] leading-[28px] font-normal text-[#1E293B]">
                        Turn static resumes into crisp, ATS-proof PDFs and live interactive
                        links like{" "}
                        <span className="font-mono text-[15px] leading-[20px] font-semibold text-[#0A2239]">
                            worldclass.cv/yourname
                        </span>
                        . Zero hidden paywalls—forever.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                        <Link
                            href="/create"
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#34C79A] px-6 py-3.5 text-[15px] leading-[20px] font-semibold text-[#0A2239] transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-[#4CC9A4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2239] focus-visible:ring-offset-2"
                        >
                            <span>Create My CV Now</span>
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

                        <Link
                            href="/templates"
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#0A2239] bg-[#FFFFFF] px-6 py-3.5 text-[15px] leading-[20px] font-semibold text-[#0A2239] transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-[#E5E7E9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2239] focus-visible:ring-offset-2"
                        >
                            <span>Browse Existing Templates</span>
                        </Link>
                    </div>

                    <p className="text-balance text-[13px] leading-[18px] font-semibold tracking-[0.1px] text-[#545F73]">
                        Instant PDF export • Local-first privacy • Bring your own AI key
                    </p>
                </div>

                {/* Hero Right Visual: Professional Man Holding CV */}
                <div className="lg:col-span-6">
                    <div className="relative overflow-hidden rounded-[16px] border border-[#334861] bg-[#0A2239] p-4">
                        <div
                            className="pointer-events-none absolute top-0 right-0 h-20 w-20 rounded-bl-[16px] border-b border-l border-[#34C79A] opacity-40"
                            aria-hidden="true"
                        />
                        <div
                            className="pointer-events-none absolute bottom-0 left-0 h-16 w-16 rounded-tr-[16px] bg-[#34C79A] opacity-20"
                            aria-hidden="true"
                        />
                        <Image
                            src={HERO_IMAGE_URL}
                            alt="Recruiter reviewing a clean printed CV resume across a desk"
                            width={1500}
                            height={1000}
                            priority
                            className="relative z-10 aspect-[4/3] w-full rounded-[12px] border border-[#334861] object-cover"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;
