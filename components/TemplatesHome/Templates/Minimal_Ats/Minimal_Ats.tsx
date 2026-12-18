"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BrandSelect } from "./BrandSelect";
import {
    DEFAULT_PDF_SETTINGS,
    MARGIN_OPTIONS,
    PAPER_FORMATS,
    downloadMinimalAtsPdf,
    getPageDimensionsMm,
    type EducationEntry,
    type ExperienceEntry,
    type MarginPreset,
    type MinimalAtsResume,
    type PaperFormatId,
    type PdfExportSettings,
    type ProjectEntry,
    type SkillGroup,
} from "./pdfExport";

const STORAGE_KEY = "worldclass_minimal_ats_v1";
const PDF_SETTINGS_STORAGE_KEY = "worldclass_minimal_ats_pdf_settings_v2";
const MAX_PHOTO_BYTES = 100 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(["image/png", "image/jpeg"]);

type EditorTab =
    | "basics"
    | "experience"
    | "projects"
    | "skills"
    | "education";

const DEFAULT_RESUME: MinimalAtsResume = {
    fullName: "Alex Morgan",
    title: "Senior Full-Stack Software Engineer",
    email: "alex.morgan@example.com",
    phone: "+1 (415) 555-0192",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmorgan",
    website: "worldclass.cv/alex",
    photoDataUrl: "",
    summary:
        "Full-stack software engineer with 7+ years of experience building high-reliability web platforms, accessible design systems, and low-latency APIs serving millions of monthly users.",
    experience: [
        {
            id: "exp-1",
            role: "Staff Software Engineer",
            company: "Northstar Labs",
            location: "San Francisco, CA",
            period: "Jan 2023 - Present",
            bullets: [
                "Architected a real-time document export pipeline serving 140,000+ monthly active users with 99.98% uptime.",
                "Reduced API p95 response latency by 42% by introducing edge caching and query batching across 12 services.",
                "Mentored 6 engineers through weekly architecture reviews and led the TypeScript strict-mode migration.",
            ],
        },
        {
            id: "exp-2",
            role: "Software Engineer II",
            company: "Veridian Cloud",
            location: "Seattle, WA",
            period: "Jun 2019 - Dec 2022",
            bullets: [
                "Built a modular UI component library adopted by 18 product squads, cutting new feature delivery time by 30%.",
                "Redesigned onboarding and profile workflows, lifting completion rates by 31% within two quarters.",
            ],
        },
    ],
    projects: [
        {
            id: "proj-1",
            name: "PulseDB Query Inspector",
            tech: "TypeScript, Node.js, PostgreSQL",
            link: "github.com/alexmorgan/pulsedb",
            description:
                "Open-source CLI and web visualizer for spotting slow SQL execution plans in CI pipelines; 1.8k+ GitHub stars.",
        },
    ],
    education: [
        {
            id: "edu-1",
            degree: "B.S. in Computer Science",
            school: "University of California, Berkeley",
            location: "Berkeley, CA",
            period: "2015 - 2019",
            details: "Relevant Coursework: Distributed Systems, Algorithms, Databases",
        },
    ],
    skills: [
        {
            id: "skill-1",
            label: "Languages",
            items: "TypeScript, JavaScript, Python, Go, SQL",
        },
        {
            id: "skill-2",
            label: "Frontend & Frameworks",
            items: "React, Next.js, Tailwind CSS, GraphQL, Node.js",
        },
        {
            id: "skill-3",
            label: "Cloud & Infrastructure",
            items: "PostgreSQL, Redis, Docker, AWS, GitHub Actions",
        },
    ],
};

function createId(prefix: string): string {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const INPUT_CLASS =
    "w-full rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-3 py-2 text-[13.5px] text-[#0A2239] placeholder:text-[#545F73]/70 focus:border-[#34C79A] focus:outline-none focus:ring-2 focus:ring-[#34C79A]/25";

const LABEL_CLASS =
    "mb-1 block text-[12px] font-semibold tracking-wide text-[#0A2239]";

export function Minimal_Ats() {
    const [resume, setResume] = useState<MinimalAtsResume>(DEFAULT_RESUME);
    const [pdfSettings, setPdfSettings] =
        useState<PdfExportSettings>(DEFAULT_PDF_SETTINGS);
    const [activeTab, setActiveTab] = useState<EditorTab>("basics");
    const [statusMessage, setStatusMessage] = useState<string>("Saved on device");
    const [photoError, setPhotoError] = useState<string>("");
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const hasLoadedSaved = useRef(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);
    const downloadTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (downloadTimerRef.current !== null) {
                window.clearTimeout(downloadTimerRef.current);
            }
        };
    }, []);

    // Restore saved draft & PDF settings from localStorage after mount
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            const rawSettings = window.localStorage.getItem(PDF_SETTINGS_STORAGE_KEY);
            window.setTimeout(() => {
                if (raw) {
                    const parsed = JSON.parse(raw) as Partial<MinimalAtsResume>;
                    if (parsed && typeof parsed === "object" && typeof parsed.fullName === "string") {
                        setResume((prev) => ({ ...prev, ...parsed }));
                        setStatusMessage("Restored draft");
                    }
                }
                if (rawSettings) {
                    const parsedSettings = JSON.parse(
                        rawSettings
                    ) as Partial<PdfExportSettings>;
                    if (parsedSettings && typeof parsedSettings === "object") {
                        setPdfSettings((prev) => ({
                            paperSize: parsedSettings.paperSize ?? prev.paperSize,
                            orientation: parsedSettings.orientation ?? prev.orientation,
                            margins: {
                                ...prev.margins,
                                ...(parsedSettings.margins ?? {}),
                            },
                        }));
                    }
                }
            }, 0);
        } catch {
            // Ignore malformed local storage
        } finally {
            hasLoadedSaved.current = true;
        }
    }, []);

    // Persist changes locally
    useEffect(() => {
        if (!hasLoadedSaved.current) return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
            window.localStorage.setItem(
                PDF_SETTINGS_STORAGE_KEY,
                JSON.stringify(pdfSettings)
            );
        } catch {
            // Ignore storage quota issues
        }
    }, [resume, pdfSettings]);

    const atsChecks = useMemo(() => {
        const hasContact =
            Boolean(resume.email.trim()) &&
            Boolean(resume.phone.trim()) &&
            Boolean(resume.location.trim());
        const hasSummary = resume.summary.trim().length >= 50;
        const totalBullets = resume.experience.reduce(
            (sum, item) => sum + item.bullets.filter((b) => b.trim()).length,
            0
        );
        const hasMetrics = resume.experience.some((item) =>
            item.bullets.some((b) => /\d+%|\d+\+|\$\d+|\d{2,}/.test(b))
        );
        const hasSkills = resume.skills.some((s) => s.items.trim().length > 0);
        const hasEducation = resume.education.some(
            (e) => e.degree.trim() || e.school.trim()
        );

        const checks = [
            { label: "Contact info complete", passed: hasContact },
            { label: "Concise summary (50+ chars)", passed: hasSummary },
            { label: "3+ experience bullet points", passed: totalBullets >= 3 },
            { label: "Measurable impact numbers", passed: hasMetrics },
            { label: "Skills & education listed", passed: hasSkills && hasEducation },
        ];
        const score = Math.round(
            (checks.filter((c) => c.passed).length / checks.length) * 100
        );
        return { checks, score };
    }, [resume]);

    const updateField = <K extends keyof MinimalAtsResume>(
        key: K,
        value: MinimalAtsResume[K]
    ) => {
        setResume((prev) => ({ ...prev, [key]: value }));
        setStatusMessage("Saved on device");
    };

    const updateExperience = (
        id: string,
        patch: Partial<ExperienceEntry>
    ) => {
        setResume((prev) => ({
            ...prev,
            experience: prev.experience.map((item) =>
                item.id === id ? { ...item, ...patch } : item
            ),
        }));
        setStatusMessage("Saved on device");
    };

    const addExperience = () => {
        setResume((prev) => ({
            ...prev,
            experience: [
                ...prev.experience,
                {
                    id: createId("exp"),
                    role: "",
                    company: "",
                    location: "",
                    period: "",
                    bullets: [""],
                },
            ],
        }));
    };

    const removeExperience = (id: string) => {
        setResume((prev) => ({
            ...prev,
            experience: prev.experience.filter((item) => item.id !== id),
        }));
    };

    const updateProject = (id: string, patch: Partial<ProjectEntry>) => {
        setResume((prev) => ({
            ...prev,
            projects: prev.projects.map((item) =>
                item.id === id ? { ...item, ...patch } : item
            ),
        }));
        setStatusMessage("Saved on device");
    };

    const addProject = () => {
        setResume((prev) => ({
            ...prev,
            projects: [
                ...prev.projects,
                { id: createId("proj"), name: "", tech: "", link: "", description: "" },
            ],
        }));
    };

    const removeProject = (id: string) => {
        setResume((prev) => ({
            ...prev,
            projects: prev.projects.filter((item) => item.id !== id),
        }));
    };

    const updateSkillGroup = (id: string, patch: Partial<SkillGroup>) => {
        setResume((prev) => ({
            ...prev,
            skills: prev.skills.map((item) =>
                item.id === id ? { ...item, ...patch } : item
            ),
        }));
        setStatusMessage("Saved on device");
    };

    const addSkillGroup = () => {
        setResume((prev) => ({
            ...prev,
            skills: [...prev.skills, { id: createId("skill"), label: "", items: "" }],
        }));
    };

    const removeSkillGroup = (id: string) => {
        setResume((prev) => ({
            ...prev,
            skills: prev.skills.filter((item) => item.id !== id),
        }));
    };

    const updateEducation = (id: string, patch: Partial<EducationEntry>) => {
        setResume((prev) => ({
            ...prev,
            education: prev.education.map((item) =>
                item.id === id ? { ...item, ...patch } : item
            ),
        }));
        setStatusMessage("Saved on device");
    };

    const addEducation = () => {
        setResume((prev) => ({
            ...prev,
            education: [
                ...prev.education,
                {
                    id: createId("edu"),
                    degree: "",
                    school: "",
                    location: "",
                    period: "",
                    details: "",
                },
            ],
        }));
    };

    const removeEducation = (id: string) => {
        setResume((prev) => ({
            ...prev,
            education: prev.education.filter((item) => item.id !== id),
        }));
    };

    const handleDownloadPdf = () => {
        if (isDownloading) return;
        setIsDownloading(true);
        setStatusMessage("Preparing PDF...");

        downloadTimerRef.current = window.setTimeout(async () => {
            try {
                await downloadMinimalAtsPdf(resume, pdfSettings);
                setStatusMessage("PDF downloaded");
            } finally {
                setIsDownloading(false);
                downloadTimerRef.current = null;
            }
        }, 2000);
    };

    const updateMargin = (
        side: keyof PdfExportSettings["margins"],
        value: MarginPreset
    ) => {
        setPdfSettings((prev) => ({
            ...prev,
            margins: {
                ...prev.margins,
                [side]: value,
            },
        }));
    };

    const pageDimensionsMm = getPageDimensionsMm(
        pdfSettings.paperSize,
        pdfSettings.orientation
    );
    const combinedMargins = `${pdfSettings.margins.top} ${pdfSettings.margins.right} ${pdfSettings.margins.bottom} ${pdfSettings.margins.left}`;

    const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const lowerName = file.name.toLowerCase();
        const isAllowedType =
            ALLOWED_PHOTO_TYPES.has(file.type) ||
            lowerName.endsWith(".png") ||
            lowerName.endsWith(".jpg") ||
            lowerName.endsWith(".jpeg");

        if (!isAllowedType) {
            setPhotoError("Only PNG or JPG images are allowed.");
            return;
        }

        if (file.size > MAX_PHOTO_BYTES) {
            const sizeKb = (file.size / 1024).toFixed(1);
            setPhotoError(`Image must be 100 KB or less (selected: ${sizeKb} KB).`);
            return;
        }

        setPhotoError("");
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                updateField("photoDataUrl", reader.result);
                setStatusMessage("Photo updated");
            }
        };
        reader.onerror = () => {
            setPhotoError("Could not read this image file.");
        };
        reader.readAsDataURL(file);
    };

    const handleRemovePhoto = () => {
        setPhotoError("");
        updateField("photoDataUrl", "");
        setStatusMessage("Photo removed");
    };

    const handleExportJson = () => {
        const blob = new Blob([JSON.stringify(resume, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${(resume.fullName || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-backup.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatusMessage("Backup exported");
    };

    const handleImportJson = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            const parsed = JSON.parse(text) as Partial<MinimalAtsResume>;
            if (parsed && typeof parsed === "object") {
                setResume((prev) => ({ ...prev, ...parsed }));
                setStatusMessage("Backup restored");
            }
        } catch {
            setStatusMessage("Invalid backup file");
        } finally {
            event.target.value = "";
        }
    };

    const handleReset = () => {
        setResume(DEFAULT_RESUME);
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch {
            // Ignore
        }
        setStatusMessage("Sample restored");
    };

    const contactItems = [
        resume.location,
        resume.email,
        resume.phone,
        resume.linkedin,
        resume.website,
    ]
        .map((v) => v.trim())
        .filter(Boolean);

    return (
        <div className="min-h-screen bg-[#F4FFF7] font-sans text-[#1E293B] print:min-h-0 print:bg-white">
            {/* Top Action Toolbar (Hidden in Print) */}
            <div className="border-b border-[#E5E7E9] bg-[#FFFFFF] print:hidden">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/templates"
                            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-3 py-1.5 text-[13px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9]"
                        >
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden="true"
                            >
                                <path
                                    d="M15.833 10H4.167M4.167 10L9.167 5M4.167 10L9.167 15"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            <span>All Templates</span>
                        </Link>

                        <span className="rounded-full border border-[#34C79A] bg-[#E5F4EB] px-3 py-1 text-[12px] font-bold text-[#0A2239]">
                            01 · Minimal ATS
                        </span>

                        <span className="text-[12px] font-medium text-[#545F73]">
                            {statusMessage}
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/json"
                            onChange={handleImportJson}
                            className="hidden"
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-3 py-2 text-[12.5px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9]"
                        >
                            Import
                        </button>

                        <button
                            type="button"
                            onClick={handleExportJson}
                            className="rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-3 py-2 text-[12.5px] font-semibold text-[#0A2239] transition-colors hover:bg-[#E5E7E9]"
                        >
                            Save Backup
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="rounded-[10px] border border-[#D0D7DE] bg-[#FFFFFF] px-3 py-2 text-[12.5px] font-semibold text-[#545F73] transition-colors hover:bg-[#E5E7E9] hover:text-[#0A2239]"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Split Workspace */}
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12 print:block print:max-w-none print:p-0">
                {/* Left Pane: Form Editor + ATS Check (Hidden in Print) */}
                <aside className="space-y-5 lg:col-span-5 print:hidden">
                    {/* ATS Readiness Score Card */}
                    <div className="rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-4 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#0A2239]">
                                ATS Readiness Score
                            </span>
                            <span className="rounded-full bg-[#E5F4EB] px-2.5 py-0.5 font-mono text-[12px] font-bold text-[#006C50]">
                                {atsChecks.score}%
                            </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E7E9]">
                            <div
                                className="h-full rounded-full bg-[#34C79A] transition-all duration-300"
                                style={{ width: `${atsChecks.score}%` }}
                            />
                        </div>
                        <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {atsChecks.checks.map((check) => (
                                <li
                                    key={check.label}
                                    className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#545F73]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`inline-block h-2 w-2 shrink-0 rounded-full ${check.passed ? "bg-[#34C79A]" : "bg-[#D0D7DE]"
                                            }`}
                                    />
                                    <span className={check.passed ? "text-[#0A2239]" : ""}>
                                        {check.label}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Section Tabs */}
                    <div className="rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] shadow-sm">
                        <div
                            role="tablist"
                            aria-label="Resume sections"
                            className="flex flex-wrap gap-1 border-b border-[#E5E7E9] p-2"
                        >
                            {(
                                [
                                    { id: "basics", label: "Basics" },
                                    { id: "experience", label: "Experience" },
                                    { id: "projects", label: "Projects" },
                                    { id: "skills", label: "Skills" },
                                    { id: "education", label: "Education" },
                                ] as const
                            ).map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-[10px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${isActive
                                                ? "bg-[#0A2239] text-white"
                                                : "text-[#545F73] hover:bg-[#F4FFF7] hover:text-[#0A2239]"
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="p-5">
                            {/* Basics & Summary */}
                            {activeTab === "basics" && (
                                <div className="space-y-4">
                                    {/* Passport Profile Photo Upload */}
                                    <div className="rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/70 p-3.5">
                                        <div className="flex items-center gap-4">
                                            <div className="relative h-[84px] w-[66px] shrink-0 overflow-hidden rounded-[8px] border border-[#D0D7DE] bg-[#FFFFFF]">
                                                {resume.photoDataUrl ? (
                                                    <Image
                                                        src={resume.photoDataUrl}
                                                        alt="Passport profile preview"
                                                        fill
                                                        unoptimized
                                                        className="object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full flex-col items-center justify-center text-[#545F73]/70">
                                                        <svg
                                                            width="22"
                                                            height="22"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            aria-hidden="true"
                                                        >
                                                            <circle
                                                                cx="12"
                                                                cy="8"
                                                                r="4"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                            />
                                                            <path
                                                                d="M5 20C5 16.686 8.134 14 12 14C15.866 14 19 16.686 19 20"
                                                                stroke="currentColor"
                                                                strokeWidth="1.8"
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                        <span className="mt-1 text-[9px] font-semibold uppercase">
                                                            Passport
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1 space-y-2">
                                                <div>
                                                    <p className="text-[12.5px] font-bold text-[#0A2239]">
                                                        Profile Photo (Passport Size)
                                                    </p>
                                                    <p className="text-[11.5px] text-[#545F73]">
                                                        PNG or JPG only • Max 100 KB
                                                    </p>
                                                </div>

                                                <input
                                                    ref={photoInputRef}
                                                    type="file"
                                                    accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                                                    onChange={handlePhotoUpload}
                                                    className="hidden"
                                                />

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => photoInputRef.current?.click()}
                                                        className="rounded-[8px] bg-[#0A2239] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#1C3249]"
                                                    >
                                                        {resume.photoDataUrl ? "Change Photo" : "Upload Photo"}
                                                    </button>
                                                    {resume.photoDataUrl && (
                                                        <button
                                                            type="button"
                                                            onClick={handleRemovePhoto}
                                                            className="rounded-[8px] border border-[#D0D7DE] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px] font-semibold text-red-600 transition-colors hover:bg-red-50"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {photoError && (
                                            <p
                                                role="alert"
                                                className="mt-2.5 rounded-[8px] border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] font-semibold text-red-700"
                                            >
                                                {photoError}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <label htmlFor="cv-fullname" className={LABEL_CLASS}>
                                                Full Name
                                            </label>
                                            <input
                                                id="cv-fullname"
                                                type="text"
                                                value={resume.fullName}
                                                onChange={(e) => updateField("fullName", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor="cv-title" className={LABEL_CLASS}>
                                                Target Role / Headline
                                            </label>
                                            <input
                                                id="cv-title"
                                                type="text"
                                                value={resume.title}
                                                onChange={(e) => updateField("title", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cv-email" className={LABEL_CLASS}>
                                                Email
                                            </label>
                                            <input
                                                id="cv-email"
                                                type="email"
                                                value={resume.email}
                                                onChange={(e) => updateField("email", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cv-phone" className={LABEL_CLASS}>
                                                Phone
                                            </label>
                                            <input
                                                id="cv-phone"
                                                type="text"
                                                value={resume.phone}
                                                onChange={(e) => updateField("phone", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cv-location" className={LABEL_CLASS}>
                                                Location
                                            </label>
                                            <input
                                                id="cv-location"
                                                type="text"
                                                value={resume.location}
                                                onChange={(e) => updateField("location", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cv-linkedin" className={LABEL_CLASS}>
                                                LinkedIn
                                            </label>
                                            <input
                                                id="cv-linkedin"
                                                type="text"
                                                value={resume.linkedin}
                                                onChange={(e) => updateField("linkedin", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor="cv-website" className={LABEL_CLASS}>
                                                Portfolio / Live Link
                                            </label>
                                            <input
                                                id="cv-website"
                                                type="text"
                                                value={resume.website}
                                                onChange={(e) => updateField("website", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor="cv-summary" className={LABEL_CLASS}>
                                                Professional Summary
                                            </label>
                                            <textarea
                                                id="cv-summary"
                                                rows={4}
                                                value={resume.summary}
                                                onChange={(e) => updateField("summary", e.target.value)}
                                                className={INPUT_CLASS}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Experience */}
                            {activeTab === "experience" && (
                                <div className="space-y-4">
                                    {resume.experience.map((item, idx) => (
                                        <div
                                            key={item.id}
                                            className="space-y-3 rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/60 p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-[12px] font-bold text-[#0A2239]">
                                                    Role #{idx + 1}
                                                </span>
                                                {resume.experience.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExperience(item.id)}
                                                        className="text-[12px] font-semibold text-red-600 hover:underline"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div>
                                                    <label className={LABEL_CLASS}>Job Title</label>
                                                    <input
                                                        type="text"
                                                        value={item.role}
                                                        onChange={(e) =>
                                                            updateExperience(item.id, { role: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Company</label>
                                                    <input
                                                        type="text"
                                                        value={item.company}
                                                        onChange={(e) =>
                                                            updateExperience(item.id, {
                                                                company: e.target.value,
                                                            })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Location</label>
                                                    <input
                                                        type="text"
                                                        value={item.location}
                                                        onChange={(e) =>
                                                            updateExperience(item.id, {
                                                                location: e.target.value,
                                                            })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Dates</label>
                                                    <input
                                                        type="text"
                                                        value={item.period}
                                                        onChange={(e) =>
                                                            updateExperience(item.id, {
                                                                period: e.target.value,
                                                            })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className={LABEL_CLASS}>
                                                    Impact Bullets (one per line)
                                                </label>
                                                <textarea
                                                    rows={4}
                                                    value={item.bullets.join("\n")}
                                                    onChange={(e) =>
                                                        updateExperience(item.id, {
                                                            bullets: e.target.value.split("\n"),
                                                        })
                                                    }
                                                    className={INPUT_CLASS}
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addExperience}
                                        className="w-full rounded-[10px] border border-dashed border-[#34C79A] bg-[#F4FFF7] py-2.5 text-[13px] font-bold text-[#006C50] transition-colors hover:bg-[#E5F4EB]"
                                    >
                                        + Add Experience
                                    </button>
                                </div>
                            )}

                            {/* Projects */}
                            {activeTab === "projects" && (
                                <div className="space-y-4">
                                    {resume.projects.map((proj, idx) => (
                                        <div
                                            key={proj.id}
                                            className="space-y-3 rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/60 p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-[12px] font-bold text-[#0A2239]">
                                                    Project #{idx + 1}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeProject(proj.id)}
                                                    className="text-[12px] font-semibold text-red-600 hover:underline"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div>
                                                    <label className={LABEL_CLASS}>Project Name</label>
                                                    <input
                                                        type="text"
                                                        value={proj.name}
                                                        onChange={(e) =>
                                                            updateProject(proj.id, { name: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Tech Stack</label>
                                                    <input
                                                        type="text"
                                                        value={proj.tech}
                                                        onChange={(e) =>
                                                            updateProject(proj.id, { tech: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className={LABEL_CLASS}>Link (GitHub / Live)</label>
                                                    <input
                                                        type="text"
                                                        value={proj.link}
                                                        onChange={(e) =>
                                                            updateProject(proj.id, { link: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className={LABEL_CLASS}>Description</label>
                                                    <textarea
                                                        rows={3}
                                                        value={proj.description}
                                                        onChange={(e) =>
                                                            updateProject(proj.id, {
                                                                description: e.target.value,
                                                            })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addProject}
                                        className="w-full rounded-[10px] border border-dashed border-[#34C79A] bg-[#F4FFF7] py-2.5 text-[13px] font-bold text-[#006C50] transition-colors hover:bg-[#E5F4EB]"
                                    >
                                        + Add Project
                                    </button>
                                </div>
                            )}

                            {/* Skills */}
                            {activeTab === "skills" && (
                                <div className="space-y-4">
                                    {resume.skills.map((group) => (
                                        <div
                                            key={group.id}
                                            className="space-y-2.5 rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/60 p-4"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <input
                                                    type="text"
                                                    value={group.label}
                                                    placeholder="Category (e.g. Languages)"
                                                    onChange={(e) =>
                                                        updateSkillGroup(group.id, { label: e.target.value })
                                                    }
                                                    className={INPUT_CLASS}
                                                />
                                                {resume.skills.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSkillGroup(group.id)}
                                                        className="shrink-0 text-[12px] font-semibold text-red-600 hover:underline"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                            <input
                                                type="text"
                                                value={group.items}
                                                placeholder="Comma-separated skills"
                                                onChange={(e) =>
                                                    updateSkillGroup(group.id, { items: e.target.value })
                                                }
                                                className={INPUT_CLASS}
                                            />
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addSkillGroup}
                                        className="w-full rounded-[10px] border border-dashed border-[#34C79A] bg-[#F4FFF7] py-2.5 text-[13px] font-bold text-[#006C50] transition-colors hover:bg-[#E5F4EB]"
                                    >
                                        + Add Skill Category
                                    </button>
                                </div>
                            )}

                            {/* Education */}
                            {activeTab === "education" && (
                                <div className="space-y-4">
                                    {resume.education.map((ed, idx) => (
                                        <div
                                            key={ed.id}
                                            className="space-y-3 rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/60 p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-[12px] font-bold text-[#0A2239]">
                                                    Education #{idx + 1}
                                                </span>
                                                {resume.education.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeEducation(ed.id)}
                                                        className="text-[12px] font-semibold text-red-600 hover:underline"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <div className="sm:col-span-2">
                                                    <label className={LABEL_CLASS}>Degree</label>
                                                    <input
                                                        type="text"
                                                        value={ed.degree}
                                                        onChange={(e) =>
                                                            updateEducation(ed.id, { degree: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>School / University</label>
                                                    <input
                                                        type="text"
                                                        value={ed.school}
                                                        onChange={(e) =>
                                                            updateEducation(ed.id, { school: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Location</label>
                                                    <input
                                                        type="text"
                                                        value={ed.location}
                                                        onChange={(e) =>
                                                            updateEducation(ed.id, {
                                                                location: e.target.value,
                                                            })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Dates / Year</label>
                                                    <input
                                                        type="text"
                                                        value={ed.period}
                                                        onChange={(e) =>
                                                            updateEducation(ed.id, { period: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                                <div>
                                                    <label className={LABEL_CLASS}>Honors / Coursework</label>
                                                    <input
                                                        type="text"
                                                        value={ed.details}
                                                        onChange={(e) =>
                                                            updateEducation(ed.id, { details: e.target.value })
                                                        }
                                                        className={INPUT_CLASS}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addEducation}
                                        className="w-full rounded-[10px] border border-dashed border-[#34C79A] bg-[#F4FFF7] py-2.5 text-[13px] font-bold text-[#006C50] transition-colors hover:bg-[#E5F4EB]"
                                    >
                                        + Add Education
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Right Pane: Live Printable Minimal ATS Sheet */}
                <section
                    aria-label="Live Minimal ATS resume preview"
                    className="lg:col-span-7 print:w-full"
                >
                    <style>{`
                        @media print {
                            @page {
                                size: ${pageDimensionsMm.widthMm}mm ${pageDimensionsMm.heightMm}mm;
                                margin: ${combinedMargins};
                            }
                        }
                    `}</style>
                    <div
                        style={{
                            aspectRatio: `${pageDimensionsMm.widthMm} / ${pageDimensionsMm.heightMm}`,
                            paddingTop: pdfSettings.margins.top,
                            paddingRight: pdfSettings.margins.right,
                            paddingBottom: pdfSettings.margins.bottom,
                            paddingLeft: pdfSettings.margins.left,
                        }}
                        className={`mx-auto w-full rounded-[12px] border border-[#D0D7DE] bg-[#FFFFFF] text-[#111827] shadow-lg print:aspect-auto print:min-h-0 print:max-w-none print:rounded-none print:border-0 print:p-0! print:shadow-none ${
                            pdfSettings.orientation === "landscape"
                                ? "max-w-[960px]"
                                : "max-w-[794px]"
                        }`}
                    >
                        {/* Header */}
                        <header className="flex items-start gap-5 border-b border-[#CBD5E1] pb-4">
                            {resume.photoDataUrl && (
                                <div className="relative h-[110px] w-[86px] shrink-0 overflow-hidden rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF]">
                                    <Image
                                        src={resume.photoDataUrl}
                                        alt={`${resume.fullName || "Candidate"} passport photo`}
                                        fill
                                        unoptimized
                                        className="object-cover"
                                    />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <h1 className="text-[26px] leading-tight font-bold tracking-tight text-[#0A2239]">
                                    {resume.fullName || "Your Name"}
                                </h1>
                                {resume.title.trim() && (
                                    <p className="mt-0.5 text-[14px] font-semibold text-[#1E293B]">
                                        {resume.title}
                                    </p>
                                )}
                                {contactItems.length > 0 && (
                                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#475569]">
                                        {contactItems.map((item, idx) => (
                                            <span key={`${item}-${idx}`} className="inline-flex items-center gap-2">
                                                {idx > 0 && <span aria-hidden="true">|</span>}
                                                <span>{item}</span>
                                            </span>
                                        ))}
                                    </p>
                                )}
                            </div>
                        </header>

                        <div className="mt-5 space-y-5 text-[13px] leading-[1.5]">
                            {/* Summary */}
                            {resume.summary.trim() && (
                                <section>
                                    <h2 className="border-b border-[#CBD5E1] pb-1 text-[11.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                                        Summary
                                    </h2>
                                    <p className="mt-2 text-[#1E293B]">{resume.summary}</p>
                                </section>
                            )}

                            {/* Experience */}
                            {resume.experience.some(
                                (e) =>
                                    e.role.trim() ||
                                    e.company.trim() ||
                                    e.bullets.some((b) => b.trim())
                            ) && (
                                    <section>
                                        <h2 className="border-b border-[#CBD5E1] pb-1 text-[11.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                                            Experience
                                        </h2>
                                        <div className="mt-2.5 space-y-4">
                                            {resume.experience.map((item) => {
                                                const cleanBullets = item.bullets.filter((b) => b.trim());
                                                if (
                                                    !item.role.trim() &&
                                                    !item.company.trim() &&
                                                    cleanBullets.length === 0
                                                ) {
                                                    return null;
                                                }
                                                return (
                                                    <div key={item.id}>
                                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                            <p className="font-bold text-[#0A2239]">
                                                                {item.role}
                                                                {item.company.trim() && (
                                                                    <span className="font-semibold text-[#334155]">
                                                                        {" "}
                                                                        — {item.company}
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-[12px] font-medium text-[#475569]">
                                                                {[item.location, item.period]
                                                                    .filter((v) => v.trim())
                                                                    .join(" | ")}
                                                            </p>
                                                        </div>
                                                        {cleanBullets.length > 0 && (
                                                            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#1E293B]">
                                                                {cleanBullets.map((bullet, bIdx) => (
                                                                    <li key={`${item.id}-b-${bIdx}`}>{bullet}</li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}

                            {/* Projects */}
                            {resume.projects.some(
                                (p) => p.name.trim() || p.description.trim()
                            ) && (
                                    <section>
                                        <h2 className="border-b border-[#CBD5E1] pb-1 text-[11.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                                            Projects
                                        </h2>
                                        <div className="mt-2.5 space-y-3">
                                            {resume.projects.map((proj) => {
                                                if (!proj.name.trim() && !proj.description.trim()) {
                                                    return null;
                                                }
                                                return (
                                                    <div key={proj.id}>
                                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                            <p className="font-bold text-[#0A2239]">
                                                                {proj.name}
                                                                {proj.tech.trim() && (
                                                                    <span className="font-normal text-[#475569]">
                                                                        {" "}
                                                                        | {proj.tech}
                                                                    </span>
                                                                )}
                                                            </p>
                                                            {proj.link.trim() && (
                                                                <span className="text-[12px] text-[#475569]">
                                                                    {proj.link}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {proj.description.trim() && (
                                                            <p className="mt-1 text-[#1E293B]">
                                                                {proj.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}

                            {/* Skills */}
                            {resume.skills.some((s) => s.label.trim() || s.items.trim()) && (
                                <section>
                                    <h2 className="border-b border-[#CBD5E1] pb-1 text-[11.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                                        Skills
                                    </h2>
                                    <ul className="mt-2 space-y-1 text-[#1E293B]">
                                        {resume.skills.map((group) => {
                                            if (!group.label.trim() && !group.items.trim()) {
                                                return null;
                                            }
                                            return (
                                                <li key={group.id}>
                                                    {group.label.trim() && (
                                                        <span className="font-bold text-[#0A2239]">
                                                            {group.label}:{" "}
                                                        </span>
                                                    )}
                                                    <span>{group.items}</span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            )}

                            {/* Education */}
                            {resume.education.some(
                                (ed) => ed.degree.trim() || ed.school.trim()
                            ) && (
                                    <section>
                                        <h2 className="border-b border-[#CBD5E1] pb-1 text-[11.5px] font-bold tracking-[0.08em] text-[#0A2239] uppercase">
                                            Education
                                        </h2>
                                        <div className="mt-2.5 space-y-2.5">
                                            {resume.education.map((ed) => {
                                                if (!ed.degree.trim() && !ed.school.trim()) return null;
                                                return (
                                                    <div key={ed.id}>
                                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                            <p className="font-bold text-[#0A2239]">
                                                                {ed.degree}
                                                                {ed.school.trim() && (
                                                                    <span className="font-semibold text-[#334155]">
                                                                        {" "}
                                                                        — {ed.school}
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-[12px] font-medium text-[#475569]">
                                                                {[ed.location, ed.period]
                                                                    .filter((v) => v.trim())
                                                                    .join(" | ")}
                                                            </p>
                                                        </div>
                                                        {ed.details.trim() && (
                                                            <p className="mt-0.5 text-[12px] text-[#475569]">
                                                                {ed.details}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}
                        </div>
                    </div>
                </section>
            </div>

            {/* Bottom-Centered Static PDF Settings & Export Controls (Hidden in Print) */}
            <section
                id="pdf-settings"
                aria-label="PDF export settings"
                className="mx-auto max-w-4xl px-6 pb-12 pt-2 print:hidden"
            >
                <div className="rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7E9] pb-4">
                        <div>
                            <h2 className="text-[16px] font-bold text-[#0A2239]">
                                PDF Settings (Optional)
                            </h2>
                            <p className="text-[12.5px] text-[#545F73]">
                                Customize margins, paper size, and orientation before downloading.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setPdfSettings(DEFAULT_PDF_SETTINGS)}
                            className="rounded-[8px] border border-[#D0D7DE] bg-[#F4FFF7] px-3 py-1.5 text-[12px] font-semibold text-[#0A2239] transition-colors hover:border-[#34C79A] hover:bg-[#E5F4EB]"
                        >
                            Reset Defaults
                        </button>
                    </div>

                    <div className="mt-5 space-y-5">
                        {/* Page Margins */}
                        <div>
                            <span className="mb-2.5 block text-[13px] font-bold text-[#0A2239]">
                                Page Margins
                            </span>

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {(
                                    [
                                        { key: "top", label: "Top" },
                                        { key: "right", label: "Right" },
                                        { key: "bottom", label: "Bottom" },
                                        { key: "left", label: "Left" },
                                    ] as const
                                ).map((side) => (
                                    <div key={side.key}>
                                        <label
                                            htmlFor={`margin-${side.key}`}
                                            className={LABEL_CLASS}
                                        >
                                            {side.label}
                                        </label>
                                        <BrandSelect
                                            id={`margin-${side.key}`}
                                            label={`${side.label} margin`}
                                            value={pdfSettings.margins[side.key]}
                                            options={MARGIN_OPTIONS.map((option) => ({
                                                value: option,
                                                label: option,
                                            }))}
                                            onChange={(val) =>
                                                updateMargin(side.key, val as MarginPreset)
                                            }
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Paper Size */}
                        <div>
                            <label htmlFor="pdf-paper-size" className={LABEL_CLASS}>
                                Paper Size
                            </label>
                            <BrandSelect
                                id="pdf-paper-size"
                                label="Paper Size"
                                value={pdfSettings.paperSize}
                                options={PAPER_FORMATS.map((format) => ({
                                    value: format.id,
                                    label: format.name,
                                }))}
                                onChange={(val) =>
                                    setPdfSettings((prev) => ({
                                        ...prev,
                                        paperSize: val as PaperFormatId,
                                    }))
                                }
                            />
                        </div>

                        {/* Orientation (Next line, side by side) */}
                        <div>
                            <span className={LABEL_CLASS}>Orientation</span>
                            <div
                                role="group"
                                aria-label="Page orientation"
                                className="grid grid-cols-2 gap-3"
                            >
                                {(["portrait", "landscape"] as const).map((mode) => {
                                    const active = pdfSettings.orientation === mode;
                                    return (
                                        <button
                                            key={mode}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() =>
                                                setPdfSettings((prev) => ({
                                                    ...prev,
                                                    orientation: mode,
                                                }))
                                            }
                                            className={`inline-flex items-center justify-center rounded-[10px] border px-4 py-2.5 text-[13px] font-semibold capitalize transition-colors ${
                                                active
                                                    ? "border-[#34C79A] bg-[#34C79A] font-bold text-[#0A2239]"
                                                    : "border-[#D0D7DE] bg-[#FFFFFF] text-[#0A2239] hover:border-[#34C79A] hover:bg-[#E5F4EB]"
                                            }`}
                                        >
                                            {mode}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Centered Bottom Export & Download Button */}
                    <div className="mt-6 flex flex-col items-center justify-center border-t border-[#E5E7E9] pt-5">
                        <button
                            type="button"
                            onClick={handleDownloadPdf}
                            disabled={isDownloading}
                            aria-busy={isDownloading}
                            className="inline-flex min-w-[230px] items-center justify-center gap-2 rounded-[12px] bg-[#34C79A] px-6 py-3 text-[14px] font-bold text-[#0A2239] shadow-sm transition-colors hover:bg-[#2ab388] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2239] disabled:cursor-wait disabled:opacity-80"
                        >
                            {isDownloading ? (
                                <>
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                        className="animate-spin"
                                    >
                                        <circle
                                            cx="12"
                                            cy="12"
                                            r="9"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeOpacity="0.25"
                                        />
                                        <path
                                            d="M21 12A9 9 0 0 0 12 3"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span>Preparing PDF...</span>
                                </>
                            ) : (
                                <>
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M12 3V15M12 15L7 10M12 15L17 10M4 19H20"
                                            stroke="currentColor"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    <span>Export &amp; Download PDF</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Minimal_Ats;
