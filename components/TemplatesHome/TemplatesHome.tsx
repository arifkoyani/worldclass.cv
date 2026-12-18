"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type TemplateCategory =
    | "All"
    | "ATS & Classic"
    | "Modern & Tech"
    | "Role-Specific"
    | "Early Career";

type PreviewStyle =
    | "minimal"
    | "latex"
    | "dense-two-col"
    | "classic-centered"
    | "dark-ide"
    | "blueprint"
    | "cards"
    | "sidebar"
    | "metrics-top"
    | "executive";

interface CvTemplate {
    number: number;
    id: string;
    name: string;
    category: Exclude<TemplateCategory, "All">;
    badge: string;
    description: string;
    preview: PreviewStyle;
}

const CATEGORIES: readonly TemplateCategory[] = [
    "All",
    "ATS & Classic",
    "Modern & Tech",
    "Role-Specific",
    "Early Career",
];

const TEMPLATES: readonly CvTemplate[] = [
    {
        number: 1,
        id: "minimal-ats",
        name: "Minimal ATS",
        category: "ATS & Classic",
        badge: "99% ATS Match",
        description:
            "Ultra-clean single-column layout engineered for effortless scanning by hiring software.",
        preview: "minimal",
    },
    {
        number: 2,
        id: "jakes-style-latex",
        name: "Jake's Style (Single-Column LaTeX)",
        category: "ATS & Classic",
        badge: "Engineering Favorite",
        description:
            "Crisp horizontal rules, tight spacing, and high information density inspired by classic technical resumes.",
        preview: "latex",
    },
    {
        number: 3,
        id: "deedy-modern",
        name: "Deedy Modern (Dense Senior Layout)",
        category: "Modern & Tech",
        badge: "High Density",
        description:
            "Compact two-column structure built to fit years of senior engineering experience cleanly on one page.",
        preview: "dense-two-col",
    },
    {
        number: 4,
        id: "harvard-classic",
        name: "Harvard Classic",
        category: "ATS & Classic",
        badge: "Traditional",
        description:
            "Timeless centered header with formal section dividers trusted by enterprise recruiters and academia.",
        preview: "classic-centered",
    },
    {
        number: 5,
        id: "terminal-dark-ide",
        name: "Terminal / Dark IDE",
        category: "Modern & Tech",
        badge: "Developer Standout",
        description:
            "High-contrast Midnight Navy theme with Mint Emerald syntax highlights—great for live web links.",
        preview: "dark-ide",
    },
    {
        number: 6,
        id: "blueprint-tech",
        name: "Blueprint (Drafting-Grid Tech)",
        category: "Modern & Tech",
        badge: "Technical Grid",
        description:
            "Precision grid aesthetic with structured spec blocks for systems, architecture, and key metrics.",
        preview: "blueprint",
    },
    {
        number: 7,
        id: "notion-style",
        name: "Notion Style (Workspace Cards)",
        category: "Modern & Tech",
        badge: "Modular Cards",
        description:
            "Clean workspace-inspired content blocks and soft callouts that make projects and skills easy to skim.",
        preview: "cards",
    },
    {
        number: 8,
        id: "two-column-tech-sidebar",
        name: "Two-Column Tech Stack Sidebar",
        category: "Modern & Tech",
        badge: "Skills Highlight",
        description:
            "Dedicated left sidebar for your core tech stack and links paired with a spacious career timeline.",
        preview: "sidebar",
    },
    {
        number: 9,
        id: "backend-systems-engineer",
        name: "Backend / Systems Engineer",
        category: "Role-Specific",
        badge: "Scale & Latency",
        description:
            "Spotlights distributed architecture, API throughput wins, and reliability impact front and center.",
        preview: "metrics-top",
    },
    {
        number: 10,
        id: "frontend-fullstack-developer",
        name: "Frontend / Full-Stack Developer",
        category: "Role-Specific",
        badge: "Live Demo Ready",
        description:
            "Balances UI craft with full-stack delivery, leaving room for live portfolio previews and repos.",
        preview: "cards",
    },
    {
        number: 11,
        id: "ai-ml-engineer",
        name: "AI & Machine Learning Engineer",
        category: "Role-Specific",
        badge: "Models & Research",
        description:
            "Dedicated focus for model benchmarks, production inference wins, papers, and open-source work.",
        preview: "dense-two-col",
    },
    {
        number: 12,
        id: "mobile-app-developer",
        name: "Mobile App Developer",
        category: "Role-Specific",
        badge: "iOS & Android",
        description:
            "Highlights shipped apps, store ratings, crash-free metrics, and direct App Store / Play Store links.",
        preview: "sidebar",
    },
    {
        number: 13,
        id: "devops-cloud-engineer",
        name: "DevOps & Cloud Engineer",
        category: "Role-Specific",
        badge: "Infra & Uptime",
        description:
            "Emphasizes deployment speed, uptime SLAs, cloud cost savings, and automation tooling.",
        preview: "metrics-top",
    },
    {
        number: 14,
        id: "senior-staff-executive",
        name: "Senior / Staff Engineer Executive",
        category: "Role-Specific",
        badge: "Leadership",
        description:
            "Commanding header band with org-wide technical scope, mentorship, and measurable business outcomes.",
        preview: "executive",
    },
    {
        number: 15,
        id: "entry-level-junior-developer",
        name: "Entry-Level / Junior Developer",
        category: "Early Career",
        badge: "Project-Boosted",
        description:
            "Puts your technical skills and real-world projects above work history so your potential stands out.",
        preview: "cards",
    },
    {
        number: 16,
        id: "software-engineer-intern-new-grad",
        name: "Software Engineer Intern / New Grad",
        category: "Early Career",
        badge: "Campus & Intern",
        description:
            "Education-first layout tailored for coursework, hackathons, internships, and early engineering wins.",
        preview: "latex",
    },
    {
        number: 17,
        id: "embedded-systems-engineer",
        name: "Embedded Systems Engineer",
        category: "Role-Specific",
        badge: "Firmware & Hardware",
        description:
            "Structured blocks for microcontrollers, RTOS, communication protocols, and board bring-up experience.",
        preview: "blueprint",
    },
    {
        number: 18,
        id: "cybersecurity-engineer",
        name: "Cybersecurity Engineer",
        category: "Role-Specific",
        badge: "Security & Audits",
        description:
            "Prominent section for security certifications, threat response, compliance, and vulnerability audits.",
        preview: "executive",
    },
    {
        number: 19,
        id: "qa-test-automation-engineer",
        name: "QA & Test Automation Engineer",
        category: "Role-Specific",
        badge: "Quality & CI",
        description:
            "Highlights test coverage improvements, automated suites, release confidence, and bug reduction metrics.",
        preview: "minimal",
    },
    {
        number: 20,
        id: "startup-project-first-builder",
        name: "Startup / Project-First Builder",
        category: "Early Career",
        badge: "Shipped Products",
        description:
            "Leads with launched products, live user traction, and proof-of-work links before traditional titles.",
        preview: "dark-ide",
    },
];

function TemplateThumbnail({ style }: { style: PreviewStyle }) {
    if (style === "dark-ide") {
        return (
            <div className="h-44 w-full overflow-hidden rounded-[10px] border border-[#334861] bg-[#0A2239] p-3.5 text-white shadow-sm">
                <div className="flex items-center justify-between border-b border-[#334861] pb-2">
                    <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#34C79A]" />
                        <div className="h-2 w-20 rounded bg-white" />
                    </div>
                    <div className="h-2 w-12 rounded bg-[#34C79A]/70" />
                </div>
                <div className="mt-3 space-y-2">
                    <div className="h-1.5 w-14 rounded bg-[#34C79A]" />
                    <div className="h-1.5 w-full rounded bg-[#334861]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#334861]" />
                </div>
                <div className="mt-3 flex gap-1.5">
                    <span className="h-4 w-12 rounded bg-[#1C3249] ring-1 ring-[#34C79A]/40" />
                    <span className="h-4 w-14 rounded bg-[#1C3249] ring-1 ring-[#34C79A]/40" />
                    <span className="h-4 w-10 rounded bg-[#1C3249] ring-1 ring-[#34C79A]/40" />
                </div>
                <div className="mt-3 space-y-1.5">
                    <div className="h-1.5 w-16 rounded bg-[#34C79A]" />
                    <div className="h-1.5 w-11/12 rounded bg-[#334861]" />
                </div>
            </div>
        );
    }

    if (style === "executive") {
        return (
            <div className="h-44 w-full overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] shadow-sm">
                <div className="bg-[#0A2239] px-3.5 py-2.5">
                    <div className="h-2.5 w-24 rounded bg-white" />
                    <div className="mt-1.5 h-1.5 w-16 rounded bg-[#34C79A]" />
                </div>
                <div className="space-y-2 p-3.5">
                    <div className="flex gap-1.5">
                        <span className="h-3.5 w-12 rounded bg-[#E5F4EB]" />
                        <span className="h-3.5 w-14 rounded bg-[#E5F4EB]" />
                    </div>
                    <div className="h-2 w-20 rounded bg-[#0A2239]/80" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
                    <div className="h-2 w-24 rounded bg-[#0A2239]/80" />
                    <div className="h-1.5 w-11/12 rounded bg-[#E5E7E9]" />
                </div>
            </div>
        );
    }

    if (style === "sidebar" || style === "dense-two-col") {
        const isDense = style === "dense-two-col";
        return (
            <div className="grid h-44 w-full grid-cols-12 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] shadow-sm">
                <div
                    className={`col-span-4 space-y-2 border-r border-[#E5E7E9] p-3 ${isDense ? "bg-[#F4FFF7]" : "bg-[#0A2239]"
                        }`}
                >
                    <div
                        className={`h-2.5 w-14 rounded ${isDense ? "bg-[#0A2239]" : "bg-white"}`}
                    />
                    <div className="h-1.5 w-10 rounded bg-[#34C79A]" />
                    <div className="space-y-1.5 pt-2">
                        <div
                            className={`h-1.5 w-full rounded ${isDense ? "bg-[#D0D7DE]" : "bg-[#334861]"}`}
                        />
                        <div
                            className={`h-1.5 w-4/5 rounded ${isDense ? "bg-[#D0D7DE]" : "bg-[#334861]"}`}
                        />
                        <div
                            className={`h-1.5 w-5/6 rounded ${isDense ? "bg-[#D0D7DE]" : "bg-[#334861]"}`}
                        />
                    </div>
                </div>
                <div className="col-span-8 space-y-2 p-3">
                    <div className="h-2 w-20 rounded bg-[#0A2239]" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
                    <div className="pt-1">
                        <div className="h-2 w-24 rounded bg-[#006C50]" />
                        <div className="mt-1.5 h-1.5 w-full rounded bg-[#E5E7E9]" />
                        <div className="mt-1 h-1.5 w-3/4 rounded bg-[#E5E7E9]" />
                    </div>
                </div>
            </div>
        );
    }

    if (style === "blueprint") {
        return (
            <div
                className="h-44 w-full space-y-2 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-3.5 shadow-sm"
                style={{
                    backgroundImage:
                        "linear-gradient(to right, rgba(52,199,154,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,199,154,0.1) 1px, transparent 1px)",
                    backgroundSize: "14px 14px",
                }}
            >
                <div className="flex items-center justify-between border-b border-[#34C79A]/50 pb-2">
                    <div className="h-2.5 w-24 rounded bg-[#0A2239]" />
                    <div className="h-3 w-12 rounded border border-[#34C79A] bg-[#E5F4EB]" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded border border-[#D0D7DE] bg-white/90 p-2">
                        <div className="h-1.5 w-12 rounded bg-[#006C50]" />
                        <div className="mt-1.5 h-1.5 w-full rounded bg-[#E5E7E9]" />
                    </div>
                    <div className="rounded border border-[#D0D7DE] bg-white/90 p-2">
                        <div className="h-1.5 w-12 rounded bg-[#006C50]" />
                        <div className="mt-1.5 h-1.5 w-full rounded bg-[#E5E7E9]" />
                    </div>
                </div>
                <div className="space-y-1.5 rounded border border-[#D0D7DE] bg-white/90 p-2">
                    <div className="h-1.5 w-20 rounded bg-[#0A2239]" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                </div>
            </div>
        );
    }

    if (style === "cards") {
        return (
            <div className="h-44 w-full space-y-2 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-3.5 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-[#34C79A]" />
                    <div>
                        <div className="h-2 w-20 rounded bg-[#0A2239]" />
                        <div className="mt-1 h-1.5 w-14 rounded bg-[#545F73]/50" />
                    </div>
                </div>
                <div className="rounded-lg border border-[#34C79A]/40 bg-[#F4FFF7] p-2">
                    <div className="h-1.5 w-16 rounded bg-[#006C50]" />
                    <div className="mt-1.5 h-1.5 w-full rounded bg-[#D0D7DE]" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-[#E5E7E9] bg-white p-2">
                        <div className="h-1.5 w-12 rounded bg-[#0A2239]" />
                        <div className="mt-1 h-1.5 w-full rounded bg-[#E5E7E9]" />
                    </div>
                    <div className="rounded-lg border border-[#E5E7E9] bg-white p-2">
                        <div className="h-1.5 w-12 rounded bg-[#0A2239]" />
                        <div className="mt-1 h-1.5 w-full rounded bg-[#E5E7E9]" />
                    </div>
                </div>
            </div>
        );
    }

    if (style === "metrics-top") {
        return (
            <div className="h-44 w-full space-y-2.5 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                    <div className="h-2.5 w-24 rounded bg-[#0A2239]" />
                    <div className="h-2 w-14 rounded bg-[#34C79A]" />
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                    <div className="rounded bg-[#E5F4EB] p-1.5">
                        <div className="h-2 w-8 rounded bg-[#006C50]" />
                        <div className="mt-1 h-1 w-full rounded bg-[#34C79A]/50" />
                    </div>
                    <div className="rounded bg-[#E5F4EB] p-1.5">
                        <div className="h-2 w-8 rounded bg-[#006C50]" />
                        <div className="mt-1 h-1 w-full rounded bg-[#34C79A]/50" />
                    </div>
                    <div className="rounded bg-[#E5F4EB] p-1.5">
                        <div className="h-2 w-8 rounded bg-[#006C50]" />
                        <div className="mt-1 h-1 w-full rounded bg-[#34C79A]/50" />
                    </div>
                </div>
                <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-20 rounded bg-[#0A2239]" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-3/4 rounded bg-[#E5E7E9]" />
                </div>
            </div>
        );
    }

    if (style === "classic-centered") {
        return (
            <div className="h-44 w-full space-y-2.5 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-3.5 shadow-sm">
                <div className="flex flex-col items-center border-b border-[#0A2239]/20 pb-2">
                    <div className="h-2.5 w-24 rounded bg-[#0A2239]" />
                    <div className="mt-1.5 h-1.5 w-32 rounded bg-[#545F73]/50" />
                </div>
                <div className="space-y-1.5">
                    <div className="h-1.5 w-20 rounded bg-[#0A2239]" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-11/12 rounded bg-[#E5E7E9]" />
                </div>
                <div className="space-y-1.5">
                    <div className="h-1.5 w-24 rounded bg-[#0A2239]" />
                    <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                    <div className="h-1.5 w-4/5 rounded bg-[#E5E7E9]" />
                </div>
            </div>
        );
    }

    const isLatex = style === "latex";
    return (
        <div className="h-44 w-full space-y-2 overflow-hidden rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] p-3.5 shadow-sm">
            <div
                className={`pb-2 ${isLatex ? "border-b-2 border-[#0A2239]" : "border-b border-[#E5E7E9]"
                    }`}
            >
                <div className="h-2.5 w-28 rounded bg-[#0A2239]" />
                <div className="mt-1.5 h-1.5 w-36 rounded bg-[#545F73]/50" />
            </div>
            <div className="space-y-1.5">
                <div
                    className={`h-1.5 w-20 rounded ${isLatex ? "bg-[#0A2239]" : "bg-[#006C50]"
                        }`}
                />
                <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                <div className="h-1.5 w-11/12 rounded bg-[#E5E7E9]" />
            </div>
            <div className="space-y-1.5 pt-1">
                <div
                    className={`h-1.5 w-24 rounded ${isLatex ? "bg-[#0A2239]" : "bg-[#006C50]"
                        }`}
                />
                <div className="h-1.5 w-full rounded bg-[#E5E7E9]" />
                <div className="h-1.5 w-5/6 rounded bg-[#E5E7E9]" />
                <div className="h-1.5 w-2/3 rounded bg-[#E5E7E9]" />
            </div>
        </div>
    );
}

export function TemplatesHome() {
    const [selectedCategory, setSelectedCategory] =
        useState<TemplateCategory>("All");
    const [searchQuery, setSearchQuery] = useState("");

    const filteredTemplates = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return TEMPLATES.filter((template) => {
            const matchesCategory =
                selectedCategory === "All" || template.category === selectedCategory;
            const matchesQuery =
                query.length === 0 ||
                template.name.toLowerCase().includes(query) ||
                template.description.toLowerCase().includes(query) ||
                template.badge.toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }, [selectedCategory, searchQuery]);

    return (
        <div className="bg-[#FFFFFF] font-sans text-[#1E293B]">
            {/* Top Hero / Directory Header */}
                <section className="border-b border-[#E5E7E9] bg-[#F4FFF7] py-12 lg:py-16">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <div className="max-w-2xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#34C79A] bg-[#E5F4EB] px-4 py-1.5 text-[13px] font-semibold text-[#0A2239]">
                                <span
                                    className="h-2 w-2 rounded-full bg-[#006C50]"
                                    aria-hidden="true"
                                />
                                20 Free ATS-Ready CV Templates • Zero Watermarks
                            </span>
                            <h1 className="mt-4 text-balance text-[32px] leading-[38px] font-extrabold tracking-[-0.8px] text-[#0A2239] md:text-[44px] md:leading-[50px]">
                                Pick a template. Make it yours in minutes.
                            </h1>
                            <p className="mt-3 text-pretty text-[16px] leading-[26px] text-[#545F73] md:text-[18px] md:leading-[28px]">
                                Choose from 20 developer, engineering, and career-ready layouts.
                                Every template exports cleanly to PDF and works as a live
                                interactive link.
                            </p>
                        </div>

                        {/* Filter & Search Toolbar */}
                        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div
                                role="group"
                                aria-label="Filter templates by category"
                                className="flex flex-wrap items-center gap-2"
                            >
                                {CATEGORIES.map((category) => {
                                    const isActive = selectedCategory === category;
                                    return (
                                        <button
                                            key={category}
                                            type="button"
                                            aria-pressed={isActive}
                                            onClick={() => setSelectedCategory(category)}
                                            className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34C79A] ${isActive
                                                    ? "bg-[#0A2239] text-white"
                                                    : "border border-[#D0D7DE] bg-[#FFFFFF] text-[#0A2239] hover:border-[#34C79A] hover:bg-[#E5F4EB]"
                                                }`}
                                        >
                                            {category}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="relative w-full lg:w-80">
                                <label htmlFor="template-search" className="sr-only">
                                    Search CV templates
                                </label>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#545F73]"
                                >
                                    <circle
                                        cx="11"
                                        cy="11"
                                        r="7"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    />
                                    <path
                                        d="M20 20L16.65 16.65"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <input
                                    id="template-search"
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search templates (e.g. LaTeX, Backend, Intern)..."
                                    className="w-full rounded-[12px] border border-[#D0D7DE] bg-[#FFFFFF] py-2.5 pr-4 pl-10 text-[14px] text-[#0A2239] placeholder:text-[#545F73] focus:border-[#34C79A] focus:outline-none focus:ring-2 focus:ring-[#34C79A]/30"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Templates Grid */}
                <section className="py-12 lg:py-16">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <div className="mb-6 flex items-center justify-between text-[13px] font-semibold text-[#545F73]">
                            <span>
                                Showing {filteredTemplates.length} of {TEMPLATES.length}{" "}
                                templates
                            </span>
                            {(selectedCategory !== "All" || searchQuery.trim() !== "") && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedCategory("All");
                                        setSearchQuery("");
                                    }}
                                    className="text-[#006C50] underline-offset-4 hover:underline"
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>

                        {filteredTemplates.length === 0 ? (
                            <div className="rounded-[16px] border border-[#D0D7DE] bg-[#F4FFF7] px-6 py-12 text-center">
                                <p className="text-[16px] font-bold text-[#0A2239]">
                                    No templates matched &ldquo;{searchQuery}&rdquo;
                                </p>
                                <p className="mt-1 text-[14px] text-[#545F73]">
                                    Try another role or clear your filters to see all 20 CV
                                    templates.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedCategory("All");
                                        setSearchQuery("");
                                    }}
                                    className="mt-4 inline-flex items-center justify-center rounded-[12px] bg-[#34C79A] px-5 py-2.5 text-[14px] font-bold text-[#0A2239] transition-colors hover:bg-[#4CC9A4]"
                                >
                                    Show All 20 Templates
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {filteredTemplates.map((template) => (
                                    <article
                                        key={template.id}
                                        className="group flex flex-col justify-between rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#34C79A] hover:shadow-lg"
                                    >
                                        <div>
                                            <div className="relative">
                                                <span className="absolute top-2.5 left-2.5 z-10 rounded-md bg-[#0A2239]/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                                                    {String(template.number).padStart(2, "0")}
                                                </span>
                                                <TemplateThumbnail style={template.preview} />
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                                <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#006C50]">
                                                    {template.badge}
                                                </span>
                                                <span className="text-[11px] font-medium text-[#545F73]">
                                                    {template.category}
                                                </span>
                                            </div>

                                            <h2 className="mt-2.5 text-[17px] leading-[24px] font-bold tracking-[-0.2px] text-[#0A2239]">
                                                {template.name}
                                            </h2>
                                            <p className="mt-1.5 text-[14px] leading-[21px] text-[#545F73]">
                                                {template.description}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E5E7E9] pt-4">
                                            <Link
                                                href={
                                                    template.id === "minimal-ats"
                                                        ? "/templates/minimal-ats"
                                                        : `/create?template=${template.id}`
                                                }
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#34C79A] px-4 py-2.5 text-[14px] font-bold text-[#0A2239] transition-colors hover:bg-[#4CC9A4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2239]"
                                            >
                                                <span>Use Template</span>
                                                <svg
                                                    width="15"
                                                    height="15"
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
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
        </div>
    );
}

export default TemplatesHome;
