import { NextRequest, NextResponse } from "next/server";
import { getCvByUsername } from "@/lib/cv-repository";

export async function GET(
    _request: NextRequest,
    context: { params: Promise<{ username: string }> }
) {
    const { username } = await context.params;

    try {
        const cv = await getCvByUsername(username);

        if (!cv) {
            return NextResponse.json({ error: "CV not found." }, { status: 404 });
        }

        return NextResponse.json(cv, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        console.error("GET /api/cv/[username] failed:", error);
        const message =
            error instanceof Error && error.message.startsWith("D1 config missing:")
                ? `${error.message} in .env`
                : "Failed to load CV.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
