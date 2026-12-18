"use client";

import { useState } from "react";

interface FaqItem {
    question: string;
    answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
    {
        question: "Is worldclass.cv really 100% free with no download paywalls?",
        answer:
            "Yes. You can build, edit, switch templates, and export clean, watermark-free PDF resumes as many times as you like for free. There are no surprise checkout screens or paid export locks.",
    },
    {
        question: "Do I have to create an account to build and export my CV?",
        answer:
            "No. You can start editing right away and save drafts directly on your device. You only choose to publish if you want a custom shareable link like worldclass.cv/yourname.",
    },
    {
        question: "How does AI job tailoring work if I don't have an API key?",
        answer:
            "You get two effortless options: paste your own OpenAI, Gemini, or Anthropic key for instant 1-click tailoring, or use our free \"Copy AI Prompt\" button to tailor your resume in your own ChatGPT or Gemini chat and paste the result right back in.",
    },
    {
        question: "Who owns my resume data and backups?",
        answer:
            "You do. Your resume stays yours—keep portable backup files right on your computer or optionally connect your own Google Drive so every copy remains under your control.",
    },
    {
        question: "Will hiring software (ATS) read my exported PDF properly?",
        answer:
            "Yes. Every template is engineered for clean, machine-readable text—never flat images—and you can check your built-in ATS readability score and recruiter eye-tracking heatmap before applying.",
    },
    {
        question: "What makes a live worldclass.cv link better than sending only a PDF?",
        answer:
            "A live link lets you showcase proof of work—like interactive project demos, GitHub repositories, Figma designs, or short intro videos—plus notifies you when recruiters view your profile or download your PDF.",
    },
];

export function Faq() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section
            id="faq"
            className="scroll-mt-20 bg-[#FFFFFF] py-16 font-sans text-[#1E293B] lg:py-24"
        >
            <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:gap-12">
                {/* Left Intro */}
                <div className="lg:col-span-5">
                    <span className="inline-flex items-center rounded-full border border-[#34C79A] bg-[#E5F4EB] px-4 py-1.5 text-[13px] leading-[18px] font-semibold text-[#0A2239]">
                        Frequently Asked Questions
                    </span>
                    <h2 className="mt-4 text-balance text-[28px] leading-[34px] font-bold tracking-[-0.5px] text-[#0A2239] md:text-[36px] md:leading-[44px] md:tracking-[-0.7px]">
                        Clear answers, zero fine print
                    </h2>
                    <p className="mt-3 text-pretty text-[16px] leading-[26px] text-[#545F73]">
                        Everything you want to know about pricing, privacy, AI job
                        tailoring, and sharing your live career profile.
                    </p>
                </div>

                {/* Right Accordion */}
                <div className="space-y-3 lg:col-span-7">
                    {FAQ_ITEMS.map((item, index) => {
                        const isOpen = openIndex === index;
                        const panelId = `faq-panel-${index}`;
                        const buttonId = `faq-button-${index}`;

                        return (
                            <div
                                key={item.question}
                                className={`rounded-[16px] border transition-colors ${isOpen
                                        ? "border-[#34C79A] bg-[#F4FFF7]"
                                        : "border-[#D0D7DE] bg-[#FFFFFF] hover:border-[#34C79A]/70"
                                    }`}
                            >
                                <h3>
                                    <button
                                        id={buttonId}
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        onClick={() => setOpenIndex(isOpen ? null : index)}
                                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[16px] leading-[24px] font-bold text-[#0A2239] focus-visible:rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A]"
                                    >
                                        <span>{item.question}</span>
                                        <span
                                            aria-hidden="true"
                                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen
                                                    ? "bg-[#34C79A] text-[#0A2239]"
                                                    : "bg-[#E5F4EB] text-[#006C50]"
                                                }`}
                                        >
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 20 20"
                                                fill="none"
                                                className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                                    }`}
                                            >
                                                <path
                                                    d="M5 7.5L10 12.5L15 7.5"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </span>
                                    </button>
                                </h3>

                                {isOpen && (
                                    <div
                                        id={panelId}
                                        role="region"
                                        aria-labelledby={buttonId}
                                        className="px-5 pb-5 text-[15px] leading-[24px] text-[#545F73]"
                                    >
                                        {item.answer}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Faq;

