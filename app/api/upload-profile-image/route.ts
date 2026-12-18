import { NextRequest, NextResponse } from "next/server";
import { normalizeUsername, validateUsername } from "@/lib/cv-repository";
import { uploadProfileImageToR2 } from "@/lib/r2";

const MAX_IMAGE_BYTES = 100 * 1024;

function detectImageType(
  buffer: Buffer
): { contentType: "image/png" | "image/jpeg"; ext: "png" | "jpg" } | null {
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { contentType: "image/png", ext: "png" };
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { contentType: "image/jpeg", ext: "jpg" };
  }

  return null;
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data body." },
      { status: 400 }
    );
  }

  const rawUsername = formData.get("username");
  if (typeof rawUsername !== "string") {
    return NextResponse.json(
      { error: "username is required." },
      { status: 400 }
    );
  }

  const username = normalizeUsername(rawUsername);
  const usernameError = validateUsername(username);
  if (usernameError) {
    return NextResponse.json({ error: usernameError }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Profile image file is required." },
      { status: 400 }
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Profile image must be 100 KB or less." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageType(buffer);
  if (!detected) {
    return NextResponse.json(
      { error: "Only valid PNG or JPG images are allowed." },
      { status: 400 }
    );
  }

  try {
    const key = `profiles/${username}-${Date.now()}.${detected.ext}`;
    const uploaded = await uploadProfileImageToR2({
      key,
      body: buffer,
      contentType: detected.contentType,
    });

    return NextResponse.json(uploaded, { status: 200 });
  } catch (error) {
    console.error("POST /api/upload-profile-image failed:", error);
    const message =
      error instanceof Error && error.message.startsWith("R2 config missing:")
        ? `${error.message} in .env`
        : "Failed to upload profile image to R2.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
