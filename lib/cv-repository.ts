import { cache } from "react";
import { batchD1, queryD1, type D1Statement } from "@/lib/d1";
import type { CvPayload } from "@/types/cv";

const USERNAME_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/;
const RESERVED = new Set([
    "api",
    "admin",
    "login",
    "logout",
    "signup",
    "dashboard",
    "settings",
    "templates",
    "create",
    "pricing",
    "about",
    "contact",
]);

export function normalizeUsername(raw: string): string {
    return raw.trim().toLowerCase();
}

export function validateUsername(username: string): string | null {
    if (!USERNAME_REGEX.test(username)) {
        return "Use 3-30 lowercase letters, numbers, or hyphens.";
    }
    if (RESERVED.has(username)) {
        return "This URL is reserved.";
    }
    return null;
}

export async function createCvFromJson(payload: CvPayload) {
    const username = normalizeUsername(payload.username ?? "");
    const validationError = validateUsername(username);
    if (validationError) {
        return { ok: false as const, status: 400, error: validationError };
    }

    const fullName = payload.fullName?.trim();
    if (!fullName) {
        return { ok: false as const, status: 400, error: "fullName is required." };
    }

    const profileImageUrl = payload.profileImageUrl?.trim() || null;
    if (profileImageUrl && /^data:/i.test(profileImageUrl)) {
        return {
            ok: false as const,
            status: 400,
            error: "Profile image must be uploaded to R2 first (base64 data URLs are not allowed).",
        };
    }

    const existing = await queryD1<{ id: number }>(
        "SELECT id FROM cvs WHERE username = ? LIMIT 1",
        [username]
    );
    if ((existing.results?.length ?? 0) > 0) {
        return { ok: false as const, status: 409, error: "Username is already taken." };
    }

    let parentInsert;
    try {
        parentInsert = await queryD1<{ id: number }>(
            `INSERT INTO cvs (
      username, full_name, title, email, phone, location,
      linkedin, website, profile_image_url, summary
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id`,
            [
                username,
                fullName,
                payload.title?.trim() ?? null,
                payload.email?.trim() ?? null,
                payload.phone?.trim() ?? null,
                payload.location?.trim() ?? null,
                payload.linkedin?.trim() ?? null,
                payload.website?.trim() ?? null,
                profileImageUrl,
                payload.summary?.trim() ?? null,
            ]
        );
    } catch (error) {
        if (
            error instanceof Error &&
            error.message.toLowerCase().includes("unique")
        ) {
            return {
                ok: false as const,
                status: 409,
                error: "Username is already taken.",
            };
        }
        throw error;
    }

    const cvId = parentInsert.results?.[0]?.id ?? parentInsert.meta?.last_row_id;
    if (!cvId) {
        throw new Error("Failed to retrieve newly created cv_id from D1.");
    }

    const childStatements: D1Statement[] = [];

    for (const exp of payload.experience ?? []) {
        if (!exp.role?.trim()) continue;
        childStatements.push({
            sql: `INSERT INTO experience (cv_id, role, company, location, period, bullets)
            VALUES (?, ?, ?, ?, ?, ?)`,
            params: [
                cvId,
                exp.role.trim(),
                exp.company?.trim() ?? null,
                exp.location?.trim() ?? null,
                exp.period?.trim() ?? null,
                JSON.stringify(
                    (exp.bullets ?? []).map((b) => b.trim()).filter(Boolean)
                ),
            ],
        });
    }

    for (const proj of payload.projects ?? []) {
        if (!proj.name?.trim()) continue;
        childStatements.push({
            sql: `INSERT INTO projects (cv_id, name, tech, link, description)
            VALUES (?, ?, ?, ?, ?)`,
            params: [
                cvId,
                proj.name.trim(),
                proj.tech?.trim() ?? null,
                proj.link?.trim() ?? null,
                proj.description?.trim() ?? null,
            ],
        });
    }

    for (const edu of payload.education ?? []) {
        if (!edu.degree?.trim()) continue;
        childStatements.push({
            sql: `INSERT INTO education (cv_id, degree, school, location, period, details)
            VALUES (?, ?, ?, ?, ?, ?)`,
            params: [
                cvId,
                edu.degree.trim(),
                edu.school?.trim() ?? null,
                edu.location?.trim() ?? null,
                edu.period?.trim() ?? null,
                edu.details?.trim() ?? null,
            ],
        });
    }

    for (const skill of payload.skills ?? []) {
        if (!skill.label?.trim()) continue;
        childStatements.push({
            sql: `INSERT INTO skills (cv_id, label, items)
            VALUES (?, ?, ?)`,
            params: [cvId, skill.label.trim(), skill.items?.trim() ?? null],
        });
    }

    try {
        await batchD1(childStatements);
    } catch (err) {
        await queryD1("DELETE FROM cvs WHERE id = ?", [cvId]);
        throw err;
    }

    return {
        ok: true as const,
        status: 201,
        data: {
            cvId,
            username,
            url: `/${username}`,
            counts: {
                experience: childStatements.filter((s) => s.sql.includes("INTO experience")).length,
                projects: childStatements.filter((s) => s.sql.includes("INTO projects")).length,
                education: childStatements.filter((s) => s.sql.includes("INTO education")).length,
                skills: childStatements.filter((s) => s.sql.includes("INTO skills")).length,
            },
        },
    };
}



export interface CvRecord {
    id: number;
    username: string;
    full_name: string;
    title: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    linkedin: string | null;
    website: string | null;
    profile_image_url: string | null;
    summary: string | null;
    created_at?: string;
    updated_at?: string;
}

function safeParseBullets(raw: string | null | undefined): string[] {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
        return [];
    }
}

export const getCvByUsername = cache(async (rawUsername: string) => {
    const username = normalizeUsername(rawUsername);
    if (validateUsername(username)) {
        return null;
    }

    const cvRes = await queryD1<CvRecord>(
        `SELECT id, username, full_name, title, email, phone, location,
                linkedin, website, profile_image_url, summary
         FROM cvs WHERE username = ? LIMIT 1`,
        [username]
    );
    const cv = cvRes.results?.[0];
    if (!cv) {
        return null;
    }

    const [expRes, projRes, eduRes, skillRes] = await Promise.all([
        queryD1<{
            id: number;
            role: string;
            company: string | null;
            location: string | null;
            period: string | null;
            bullets: string | null;
        }>(
            "SELECT id, role, company, location, period, bullets FROM experience WHERE cv_id = ? ORDER BY id ASC",
            [cv.id]
        ),
        queryD1<{
            id: number;
            name: string;
            tech: string | null;
            link: string | null;
            description: string | null;
        }>(
            "SELECT id, name, tech, link, description FROM projects WHERE cv_id = ? ORDER BY id ASC",
            [cv.id]
        ),
        queryD1<{
            id: number;
            degree: string;
            school: string | null;
            location: string | null;
            period: string | null;
            details: string | null;
        }>(
            "SELECT id, degree, school, location, period, details FROM education WHERE cv_id = ? ORDER BY id ASC",
            [cv.id]
        ),
        queryD1<{
            id: number;
            label: string;
            items: string | null;
        }>(
            "SELECT id, label, items FROM skills WHERE cv_id = ? ORDER BY id ASC",
            [cv.id]
        ),
    ]);

    return {
        ...cv,
        experience: (expRes.results ?? []).map((row) => ({
            ...row,
            bullets: safeParseBullets(row.bullets),
        })),
        projects: projRes.results ?? [],
        education: eduRes.results ?? [],
        skills: skillRes.results ?? [],
    };
});