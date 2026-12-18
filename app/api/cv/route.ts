import { NextRequest, NextResponse } from "next/server";
import { createCvFromJson } from "@/lib/cv-repository";
import type { CvPayload } from "@/types/cv";

export async function POST(request: NextRequest) {
    let body: CvPayload;

    try {
        body = (await request.json()) as CvPayload;
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    try {
        const result = await createCvFromJson(body);
        if (!result.ok) {
            return NextResponse.json({ error: result.error }, { status: result.status });
        }

        return NextResponse.json(result.data, { status: result.status });
    } catch (error) {
        console.error("POST /api/cv failed:", error);
        return NextResponse.json(
            { error: "Failed to save CV to database." },
            { status: 500 }
        );
    }
}