import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCvByUsername } from "@/lib/cv-repository";

interface PageProps {
    params: Promise<{ username: string }>;
}

function normalizeExternalUrl(raw: string | null | undefined): string | null {
    const trimmed = raw?.trim();
    if (!trimmed) return null;

    if (/^(javascript|data|vbscript):/i.test(trimmed)) {
        return null;
    }

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    return `https://${trimmed}`;
}

export async function generateMetadata({
    params,
}: PageProps): Promise<Metadata> {
    await io();
    const { username } = await params;

    try {
        const cv = await getCvByUsername(username);
        if (!cv) {
            return { title: "CV Not Found | worldclass.cv" };
        }

        const ogImage =
            cv.profile_image_url && !cv.profile_image_url.startsWith("data:")
                ? [cv.profile_image_url]
                : undefined;

        return {
            title: `${cv.full_name} | worldclass.cv`,
            description:
                cv.summary ??
                (cv.title
                    ? `${cv.full_name} — ${cv.title}`
                    : `Public CV for ${cv.username}`),
            openGraph: {
                title: `${cv.full_name} | worldclass.cv`,
                description: cv.summary ?? `Public CV for ${cv.username}`,
                images: ogImage,
            },
        };
    } catch {
        return { title: "Public CV | worldclass.cv" };
    }
}

function PublicCvSkeleton() {
    return (
        <div className="mx-auto max-w-4xl px-6 py-12">
            <div className="animate-pulse rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-8 shadow-sm sm:p-10">
                <div className="flex items-start gap-5 border-b border-[#E5E7E9] pb-6">
                    <div className="h-[100px] w-[78px] shrink-0 rounded-[8px] bg-[#E5E7E9]" />
                    <div className="flex-1 space-y-3">
                        <div className="h-7 w-56 rounded bg-[#E5E7E9]" />
                        <div className="h-4 w-40 rounded bg-[#E5F4EB]" />
                        <div className="h-3.5 w-72 rounded bg-[#E5E7E9]" />
                    </div>
                </div>
                <div className="mt-8 space-y-5">
                    <div className="h-4 w-28 rounded bg-[#E5E7E9]" />
                    <div className="h-16 w-full rounded bg-[#F4FFF7]" />
                    <div className="h-4 w-32 rounded bg-[#E5E7E9]" />
                    <div className="h-24 w-full rounded bg-[#F4FFF7]" />
                </div>
            </div>
        </div>
    );
}

async function PublicCvContent({
    params,
}: {
    params: Promise<{ username: string }>;
}) {
    await io();
    const { username } = await params;
    const cv = await getCvByUsername(username);

    if (!cv) {
        notFound();
    }

    const contactParts = [cv.location, cv.email, cv.phone].filter(Boolean);
    const linkedinUrl = normalizeExternalUrl(cv.linkedin);
    const websiteUrl = normalizeExternalUrl(cv.website);

    return (
        <div className="mx-auto max-w-4xl px-6 py-10 sm:py-14 print:max-w-none print:p-0">
            <article className="rounded-[16px] border border-[#D0D7DE] bg-[#FFFFFF] p-7 text-[#1E293B] shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
                <header className="flex flex-col gap-5 border-b border-[#E5E7E9] pb-7 sm:flex-row sm:items-start">
                    {cv.profile_image_url && (
                        <div className="relative h-[110px] w-[86px] shrink-0 overflow-hidden rounded-[8px] border border-[#D0D7DE] bg-[#FFFFFF]">
                            <Image
                                src={cv.profile_image_url}
                                alt={cv.full_name}
                                fill
                                unoptimized
                                className="object-cover"
                            />
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h1 className="text-3xl font-extrabold tracking-tight text-[#0A2239]">
                                    {cv.full_name}
                                </h1>
                                {cv.title && (
                                    <p className="mt-1 text-base font-semibold text-[#1E293B]">
                                        {cv.title}
                                    </p>
                                )}
                            </div>
                            <span className="rounded-full border border-[#34C79A]/40 bg-[#E5F4EB] px-3 py-1 font-mono text-xs font-semibold text-[#006C50] print:hidden">
                                worldclass.cv/{cv.username}
                            </span>
                        </div>

                        {contactParts.length > 0 && (
                            <p className="mt-2.5 text-sm text-[#545F73]">
                                {contactParts.join(" · ")}
                            </p>
                        )}

                        {(linkedinUrl || websiteUrl) && (
                            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-[#0A2239]">
                                {linkedinUrl && (
                                    <a
                                        href={linkedinUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline decoration-[#34C79A] underline-offset-4 transition-colors hover:text-[#006C50]"
                                    >
                                        LinkedIn
                                    </a>
                                )}
                                {websiteUrl && (
                                    <a
                                        href={websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline decoration-[#34C79A] underline-offset-4 transition-colors hover:text-[#006C50]"
                                    >
                                        Website
                                    </a>
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {cv.summary && (
                    <section className="mt-7">
                        <h2 className="border-b border-[#E5E7E9] pb-1.5 text-xs font-bold tracking-wider text-[#0A2239] uppercase">
                            Summary
                        </h2>
                        <p className="mt-3 leading-relaxed text-[#1E293B]">
                            {cv.summary}
                        </p>
                    </section>
                )}

                {cv.experience.length > 0 && (
                    <section className="mt-8">
                        <h2 className="border-b border-[#E5E7E9] pb-1.5 text-xs font-bold tracking-wider text-[#0A2239] uppercase">
                            Experience
                        </h2>
                        <div className="mt-4 space-y-6">
                            {cv.experience.map((exp) => (
                                <article
                                    key={exp.id}
                                    className="border-l-2 border-[#34C79A] pl-4"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-bold text-[#0A2239]">
                                            {exp.role}
                                            {exp.company ? ` — ${exp.company}` : ""}
                                        </h3>
                                        {(exp.location || exp.period) && (
                                            <span className="text-xs font-medium text-[#545F73]">
                                                {[exp.location, exp.period]
                                                    .filter(Boolean)
                                                    .join(" | ")}
                                            </span>
                                        )}
                                    </div>
                                    {exp.bullets.length > 0 && (
                                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#1E293B]">
                                            {exp.bullets.map((bullet, idx) => (
                                                <li key={idx}>{bullet}</li>
                                            ))}
                                        </ul>
                                    )}
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {cv.projects.length > 0 && (
                    <section className="mt-8">
                        <h2 className="border-b border-[#E5E7E9] pb-1.5 text-xs font-bold tracking-wider text-[#0A2239] uppercase">
                            Projects
                        </h2>
                        <div className="mt-4 space-y-4">
                            {cv.projects.map((project) => {
                                const projectHref = normalizeExternalUrl(project.link);
                                return (
                                    <article
                                        key={project.id}
                                        className="rounded-[12px] border border-[#E5E7E9] bg-[#F4FFF7]/60 p-4"
                                    >
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <h3 className="font-bold text-[#0A2239]">
                                                {project.name}
                                            </h3>
                                            {projectHref && (
                                                <a
                                                    href={projectHref}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs font-semibold text-[#006C50] underline underline-offset-4 hover:text-[#0A2239]"
                                                >
                                                    View project
                                                </a>
                                            )}
                                        </div>
                                        {project.tech && (
                                            <p className="mt-1 font-mono text-xs text-[#545F73]">
                                                {project.tech}
                                            </p>
                                        )}
                                        {project.description && (
                                            <p className="mt-2 text-sm text-[#1E293B]">
                                                {project.description}
                                            </p>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    </section>
                )}

                {cv.education.length > 0 && (
                    <section className="mt-8">
                        <h2 className="border-b border-[#E5E7E9] pb-1.5 text-xs font-bold tracking-wider text-[#0A2239] uppercase">
                            Education
                        </h2>
                        <div className="mt-4 space-y-4">
                            {cv.education.map((edu) => (
                                <article key={edu.id}>
                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="font-bold text-[#0A2239]">
                                            {edu.degree}
                                            {edu.school ? ` — ${edu.school}` : ""}
                                        </h3>
                                        {(edu.location || edu.period) && (
                                            <span className="text-xs font-medium text-[#545F73]">
                                                {[edu.location, edu.period]
                                                    .filter(Boolean)
                                                    .join(" | ")}
                                            </span>
                                        )}
                                    </div>
                                    {edu.details && (
                                        <p className="mt-1 text-sm text-[#545F73]">
                                            {edu.details}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {cv.skills.length > 0 && (
                    <section className="mt-8">
                        <h2 className="border-b border-[#E5E7E9] pb-1.5 text-xs font-bold tracking-wider text-[#0A2239] uppercase">
                            Skills
                        </h2>
                        <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {cv.skills.map((skill) => (
                                <div
                                    key={skill.id}
                                    className="rounded-[10px] border border-[#E5E7E9] bg-[#F4FFF7]/60 px-3.5 py-2.5 text-sm"
                                >
                                    <dt className="font-bold text-[#0A2239]">
                                        {skill.label}
                                    </dt>
                                    {skill.items && (
                                        <dd className="mt-0.5 text-[#545F73]">
                                            {skill.items}
                                        </dd>
                                    )}
                                </div>
                            ))}
                        </dl>
                    </section>
                )}
            </article>

            <div className="mt-6 flex items-center justify-center print:hidden">
                <Link
                    href="/templates/minimal-ats"
                    className="text-xs font-semibold text-[#545F73] transition-colors hover:text-[#0A2239]"
                >
                    Built free with <span className="text-[#006C50]">worldclass.cv</span>
                </Link>
            </div>
        </div>
    );
}

export default function PublicCvPage({ params }: PageProps) {
    return (
        <div className="min-h-full bg-[#F4FFF7] font-sans print:bg-white">
            <Suspense fallback={<PublicCvSkeleton />}>
                <PublicCvContent params={params} />
            </Suspense>
        </div>
    );
}