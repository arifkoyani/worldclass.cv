import { NextRequest, NextResponse } from "next/server";
import { queryD1 } from "@/lib/d1";
import { normalizeUsername, validateUsername } from "@/lib/cv-repository";

export async function GET(request: NextRequest) {
    const raw = request.nextUrl.searchParams.get("username") ?? "";
    const username = normalizeUsername(raw);
    const validationError = validateUsername(username);

    if (validationError) {
        return NextResponse.json({
            available: false,
            username,
            reason: validationError,
        });
    }

    try {
        const result = await queryD1<{ id: number }>(
            "SELECT id FROM cvs WHERE username = ? LIMIT 1",
            [username]
        );

        const available = (result.results?.length ?? 0) === 0;
        return NextResponse.json({
            available,
            username,
            reason: available ? undefined : "Username is already taken.",
        });
    } catch (error) {
        console.error("check-username error:", error);
        const message =
            error instanceof Error && error.message.startsWith("D1 config missing:")
                ? `${error.message} in .env`
                : "Failed to verify username availability.";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
